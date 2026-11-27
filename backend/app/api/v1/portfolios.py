from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.portfolio import Holding, Portfolio, Transaction
from app.models.user import User
from app.schemas.portfolio import (
    HoldingCreate,
    HoldingUpdate,
    PortfolioCreate,
    PortfolioDetailResponse,
    PortfolioSummary,
    TransactionCreate,
    TransactionResponse,
)
from app.services.market_prices import get_reference_price
from app.services.portfolio_math import build_portfolio_detail, build_portfolio_summary

router = APIRouter(prefix="/portfolios", tags=["Portfolios"])


def _get_user_portfolio(db: Session, portfolio_id: int, user_id: int) -> Portfolio:
    stmt = (
        select(Portfolio)
        .options(selectinload(Portfolio.holdings), selectinload(Portfolio.transactions))
        .where(Portfolio.id == portfolio_id, Portfolio.user_id == user_id)
    )
    portfolio = db.scalar(stmt)
    if portfolio is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio not found.",
        )
    return portfolio


@router.get("", response_model=list[PortfolioSummary])
def list_portfolios(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[PortfolioSummary]:
    """List all portfolios owned by the authenticated user."""
    stmt = (
        select(Portfolio)
        .options(selectinload(Portfolio.holdings), selectinload(Portfolio.transactions))
        .where(Portfolio.user_id == current_user.id)
        .order_by(Portfolio.created_at.desc())
    )
    portfolios = list(db.scalars(stmt).all())
    return [build_portfolio_summary(p) for p in portfolios]


@router.post("", response_model=PortfolioDetailResponse, status_code=status.HTTP_201_CREATED)
def create_portfolio(
    payload: PortfolioCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PortfolioDetailResponse:
    """Create a new investment portfolio."""
    portfolio = Portfolio(
        user_id=current_user.id,
        name=payload.name.strip(),
        description=payload.description.strip(),
        currency=payload.currency.strip().upper(),
    )
    db.add(portfolio)
    db.commit()
    db.refresh(portfolio)
    return build_portfolio_detail(_get_user_portfolio(db, portfolio.id, current_user.id))


@router.get("/{portfolio_id}", response_model=PortfolioDetailResponse)
def get_portfolio_detail(
    portfolio_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PortfolioDetailResponse:
    """Return full portfolio summary, holdings, weights, allocation, and transactions."""
    portfolio = _get_user_portfolio(db, portfolio_id, current_user.id)
    return build_portfolio_detail(portfolio)


@router.delete("/{portfolio_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_portfolio(
    portfolio_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    """Delete a portfolio and its holdings/transactions."""
    portfolio = _get_user_portfolio(db, portfolio_id, current_user.id)
    db.delete(portfolio)
    db.commit()


@router.post(
    "/{portfolio_id}/holdings",
    response_model=PortfolioDetailResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_holding(
    portfolio_id: int,
    payload: HoldingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PortfolioDetailResponse:
    """Add a holding to a portfolio (or average into an existing symbol) and log a BUY transaction."""
    portfolio = _get_user_portfolio(db, portfolio_id, current_user.id)
    symbol = payload.symbol.strip().upper()
    _, default_name, _ = get_reference_price(symbol, fallback_price=payload.average_cost)
    display_name = payload.name.strip() or default_name

    existing = next((h for h in portfolio.holdings if h.symbol.upper() == symbol), None)
    if existing is not None:
        total_cost = existing.quantity * existing.average_cost + payload.quantity * payload.average_cost
        new_qty = existing.quantity + payload.quantity
        existing.quantity = new_qty
        existing.average_cost = total_cost / new_qty if new_qty > 0 else 0.0
        existing.asset_type = payload.asset_type
        if payload.current_price is not None:
            existing.current_price = payload.current_price
        if payload.name.strip():
            existing.name = display_name
    else:
        holding = Holding(
            portfolio_id=portfolio.id,
            symbol=symbol,
            name=display_name,
            asset_type=payload.asset_type,
            quantity=payload.quantity,
            average_cost=payload.average_cost,
            current_price=payload.current_price,
        )
        db.add(holding)

    db.add(
        Transaction(
            portfolio_id=portfolio.id,
            symbol=symbol,
            transaction_type="BUY",
            quantity=payload.quantity,
            price=payload.average_cost,
            notes="Added via Portfolio holding",
        )
    )
    db.commit()
    return build_portfolio_detail(_get_user_portfolio(db, portfolio.id, current_user.id))


@router.patch("/{portfolio_id}/holdings/{holding_id}", response_model=PortfolioDetailResponse)
def update_holding(
    portfolio_id: int,
    holding_id: int,
    payload: HoldingUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PortfolioDetailResponse:
    """Update a holding's quantity, average cost, current price, or asset type."""
    portfolio = _get_user_portfolio(db, portfolio_id, current_user.id)
    holding = next((h for h in portfolio.holdings if h.id == holding_id), None)
    if holding is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Holding not found.")

    if payload.quantity is not None:
        holding.quantity = payload.quantity
    if payload.average_cost is not None:
        holding.average_cost = payload.average_cost
    if payload.current_price is not None:
        holding.current_price = payload.current_price
    if payload.asset_type is not None:
        holding.asset_type = payload.asset_type

    db.commit()
    return build_portfolio_detail(_get_user_portfolio(db, portfolio.id, current_user.id))


@router.delete("/{portfolio_id}/holdings/{holding_id}", response_model=PortfolioDetailResponse)
def delete_holding(
    portfolio_id: int,
    holding_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PortfolioDetailResponse:
    """Remove a holding from a portfolio."""
    portfolio = _get_user_portfolio(db, portfolio_id, current_user.id)
    holding = next((h for h in portfolio.holdings if h.id == holding_id), None)
    if holding is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Holding not found.")

    db.delete(holding)
    db.commit()
    return build_portfolio_detail(_get_user_portfolio(db, portfolio.id, current_user.id))


@router.get("/{portfolio_id}/transactions", response_model=list[TransactionResponse])
def list_transactions(
    portfolio_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[TransactionResponse]:
    """List recorded transactions for a portfolio."""
    portfolio = _get_user_portfolio(db, portfolio_id, current_user.id)
    ordered = sorted(portfolio.transactions, key=lambda tx: (tx.executed_at, tx.id), reverse=True)
    return [TransactionResponse.model_validate(tx) for tx in ordered]


@router.post(
    "/{portfolio_id}/transactions",
    response_model=PortfolioDetailResponse,
    status_code=status.HTTP_201_CREATED,
)
def record_transaction(
    portfolio_id: int,
    payload: TransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PortfolioDetailResponse:
    """Record a BUY or SELL transaction and update the corresponding holding."""
    portfolio = _get_user_portfolio(db, portfolio_id, current_user.id)
    symbol = payload.symbol.strip().upper()
    existing = next((h for h in portfolio.holdings if h.symbol.upper() == symbol), None)

    if payload.transaction_type == "SELL":
        if existing is None or existing.quantity < payload.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient {symbol} shares to sell.",
            )
        remaining = existing.quantity - payload.quantity
        if remaining <= 1e-8:
            db.delete(existing)
        else:
            existing.quantity = remaining
    else:
        _, default_name, _ = get_reference_price(symbol, fallback_price=payload.price)
        if existing is not None:
            total_cost = existing.quantity * existing.average_cost + payload.quantity * payload.price
            new_qty = existing.quantity + payload.quantity
            existing.quantity = new_qty
            existing.average_cost = total_cost / new_qty if new_qty > 0 else 0.0
        else:
            db.add(
                Holding(
                    portfolio_id=portfolio.id,
                    symbol=symbol,
                    name=default_name,
                    asset_type="Stock",
                    quantity=payload.quantity,
                    average_cost=payload.price,
                )
            )

    db.add(
        Transaction(
            portfolio_id=portfolio.id,
            symbol=symbol,
            transaction_type=payload.transaction_type,
            quantity=payload.quantity,
            price=payload.price,
            notes=payload.notes.strip(),
        )
    )
    db.commit()
    return build_portfolio_detail(_get_user_portfolio(db, portfolio.id, current_user.id))
