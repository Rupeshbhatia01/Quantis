from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.watchlist import WatchlistItem
from app.schemas.watchlist import WatchlistCreate, WatchlistResponse
from app.services.market_prices import get_reference_price

router = APIRouter(prefix="/watchlist", tags=["Watchlist"])


def _to_response(item: WatchlistItem) -> WatchlistResponse:
    price, default_name, is_demo = get_reference_price(item.symbol)
    return WatchlistResponse(
        id=item.id,
        symbol=item.symbol,
        name=item.name or default_name,
        current_price=round(price, 2),
        is_demo_price=is_demo,
        target_price=item.target_price,
        notes=item.notes,
        created_at=item.created_at,
    )


@router.get("", response_model=list[WatchlistResponse])
def list_watchlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[WatchlistResponse]:
    """List all watchlist symbols for the authenticated user."""
    stmt = (
        select(WatchlistItem)
        .where(WatchlistItem.user_id == current_user.id)
        .order_by(WatchlistItem.created_at.desc())
    )
    items = list(db.scalars(stmt).all())
    return [_to_response(item) for item in items]


@router.post("", response_model=WatchlistResponse, status_code=status.HTTP_201_CREATED)
def add_watchlist_item(
    payload: WatchlistCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WatchlistResponse:
    """Add a ticker symbol to the user's watchlist."""
    symbol = payload.symbol.strip().upper()
    existing = db.scalar(
        select(WatchlistItem).where(
            WatchlistItem.user_id == current_user.id,
            WatchlistItem.symbol == symbol,
        )
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"{symbol} is already on your watchlist.",
        )

    _, default_name, _ = get_reference_price(symbol)
    item = WatchlistItem(
        user_id=current_user.id,
        symbol=symbol,
        name=payload.name.strip() or default_name,
        target_price=payload.target_price,
        notes=payload.notes.strip(),
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return _to_response(item)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_watchlist_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    """Remove an item from the user's watchlist."""
    item = db.scalar(
        select(WatchlistItem).where(
            WatchlistItem.id == item_id,
            WatchlistItem.user_id == current_user.id,
        )
    )
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Watchlist item not found.")

    db.delete(item)
    db.commit()
