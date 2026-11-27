from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PortfolioCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=500)
    currency: str = Field(default="USD", min_length=3, max_length=10)


class HoldingCreate(BaseModel):
    symbol: str = Field(min_length=1, max_length=20)
    name: str = Field(default="", max_length=120)
    asset_type: Literal["Stock", "ETF", "Bond", "Crypto", "Cash", "Other"] = "Stock"
    quantity: float = Field(gt=0)
    average_cost: float = Field(ge=0)
    current_price: float | None = Field(default=None, ge=0)


class HoldingUpdate(BaseModel):
    quantity: float | None = Field(default=None, gt=0)
    average_cost: float | None = Field(default=None, ge=0)
    current_price: float | None = Field(default=None, ge=0)
    asset_type: Literal["Stock", "ETF", "Bond", "Crypto", "Cash", "Other"] | None = None


class TransactionCreate(BaseModel):
    symbol: str = Field(min_length=1, max_length=20)
    transaction_type: Literal["BUY", "SELL"]
    quantity: float = Field(gt=0)
    price: float = Field(ge=0)
    notes: str = Field(default="", max_length=500)


class TransactionResponse(BaseModel):
    id: int
    portfolio_id: int
    symbol: str
    transaction_type: str
    quantity: float
    price: float
    notes: str
    executed_at: datetime

    model_config = ConfigDict(from_attributes=True)


class HoldingResponse(BaseModel):
    id: int
    portfolio_id: int
    symbol: str
    name: str
    asset_type: str
    quantity: float
    average_cost: float
    current_price: float
    is_demo_price: bool
    cost_basis: float
    market_value: float
    unrealized_pnl: float
    unrealized_pnl_pct: float
    weight_pct: float
    created_at: datetime


class AssetAllocationItem(BaseModel):
    asset_type: str
    market_value: float
    weight_pct: float


class PortfolioSummary(BaseModel):
    id: int
    name: str
    description: str
    currency: str
    holdings_count: int
    total_invested: float
    portfolio_value: float
    unrealized_pnl: float
    unrealized_return_pct: float
    realized_pnl: float
    uses_demo_prices: bool
    created_at: datetime


class PortfolioDetailResponse(PortfolioSummary):
    holdings: list[HoldingResponse]
    asset_allocation: list[AssetAllocationItem]
    transactions: list[TransactionResponse]
