from collections import defaultdict

from app.models.portfolio import Holding, Portfolio, Transaction
from app.schemas.portfolio import (
    AssetAllocationItem,
    HoldingResponse,
    PortfolioDetailResponse,
    PortfolioSummary,
    TransactionResponse,
)
from app.services.market_prices import get_reference_price


def calculate_realized_pnl(transactions: list[Transaction]) -> float:
    """Compute realized profit/loss from chronological BUY and SELL transactions."""
    ordered = sorted(transactions, key=lambda tx: (tx.executed_at, tx.id))
    positions: dict[str, dict[str, float]] = defaultdict(lambda: {"qty": 0.0, "avg_cost": 0.0})
    realized = 0.0

    for tx in ordered:
        sym = tx.symbol.upper()
        pos = positions[sym]
        if tx.transaction_type == "BUY":
            total_cost = pos["qty"] * pos["avg_cost"] + tx.quantity * tx.price
            new_qty = pos["qty"] + tx.quantity
            pos["avg_cost"] = total_cost / new_qty if new_qty > 0 else 0.0
            pos["qty"] = new_qty
        elif tx.transaction_type == "SELL":
            sold_qty = min(tx.quantity, pos["qty"]) if pos["qty"] > 0 else tx.quantity
            realized += (tx.price - pos["avg_cost"]) * sold_qty
            pos["qty"] = max(0.0, pos["qty"] - tx.quantity)

    return round(realized, 2)


def _resolve_holding_price(holding: Holding) -> tuple[float, bool]:
    if holding.current_price is not None:
        return float(holding.current_price), False
    demo_price, _, is_demo = get_reference_price(holding.symbol, fallback_price=holding.average_cost)
    return demo_price, is_demo


def build_portfolio_summary(portfolio: Portfolio) -> PortfolioSummary:
    """Build summary metrics for a portfolio."""
    total_invested = 0.0
    portfolio_value = 0.0
    uses_demo = False

    for holding in portfolio.holdings:
        price, is_demo = _resolve_holding_price(holding)
        if is_demo:
            uses_demo = True
        total_invested += holding.quantity * holding.average_cost
        portfolio_value += holding.quantity * price

    unrealized_pnl = portfolio_value - total_invested
    unrealized_return_pct = (unrealized_pnl / total_invested * 100.0) if total_invested > 0 else 0.0
    realized_pnl = calculate_realized_pnl(portfolio.transactions)

    return PortfolioSummary(
        id=portfolio.id,
        name=portfolio.name,
        description=portfolio.description,
        currency=portfolio.currency,
        holdings_count=len(portfolio.holdings),
        total_invested=round(total_invested, 2),
        portfolio_value=round(portfolio_value, 2),
        unrealized_pnl=round(unrealized_pnl, 2),
        unrealized_return_pct=round(unrealized_return_pct, 2),
        realized_pnl=realized_pnl,
        uses_demo_prices=uses_demo,
        created_at=portfolio.created_at,
    )


def build_portfolio_detail(portfolio: Portfolio) -> PortfolioDetailResponse:
    """Build full portfolio breakdown with holding weights and asset allocation."""
    summary = build_portfolio_summary(portfolio)
    total_value = summary.portfolio_value

    holding_responses: list[HoldingResponse] = []
    allocation_totals: dict[str, float] = defaultdict(float)

    for holding in portfolio.holdings:
        price, is_demo = _resolve_holding_price(holding)
        cost_basis = holding.quantity * holding.average_cost
        market_value = holding.quantity * price
        unrealized_pnl = market_value - cost_basis
        unrealized_pnl_pct = (unrealized_pnl / cost_basis * 100.0) if cost_basis > 0 else 0.0
        weight_pct = (market_value / total_value * 100.0) if total_value > 0 else 0.0

        allocation_totals[holding.asset_type] += market_value

        holding_responses.append(
            HoldingResponse(
                id=holding.id,
                portfolio_id=holding.portfolio_id,
                symbol=holding.symbol,
                name=holding.name or holding.symbol,
                asset_type=holding.asset_type,
                quantity=round(holding.quantity, 6),
                average_cost=round(holding.average_cost, 2),
                current_price=round(price, 2),
                is_demo_price=is_demo,
                cost_basis=round(cost_basis, 2),
                market_value=round(market_value, 2),
                unrealized_pnl=round(unrealized_pnl, 2),
                unrealized_pnl_pct=round(unrealized_pnl_pct, 2),
                weight_pct=round(weight_pct, 2),
                created_at=holding.created_at,
            )
        )

    holding_responses.sort(key=lambda item: item.market_value, reverse=True)

    asset_allocation = [
        AssetAllocationItem(
            asset_type=asset_type,
            market_value=round(val, 2),
            weight_pct=round((val / total_value * 100.0) if total_value > 0 else 0.0, 2),
        )
        for asset_type, val in sorted(allocation_totals.items(), key=lambda x: x[1], reverse=True)
    ]

    ordered_tx = sorted(portfolio.transactions, key=lambda tx: (tx.executed_at, tx.id), reverse=True)

    return PortfolioDetailResponse(
        **summary.model_dump(),
        holdings=holding_responses,
        asset_allocation=asset_allocation,
        transactions=[TransactionResponse.model_validate(tx) for tx in ordered_tx],
    )
