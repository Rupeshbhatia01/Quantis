from datetime import datetime

from pydantic import BaseModel, Field


class WatchlistCreate(BaseModel):
    symbol: str = Field(min_length=1, max_length=20)
    name: str = Field(default="", max_length=120)
    target_price: float | None = Field(default=None, ge=0)
    notes: str = Field(default="", max_length=500)


class WatchlistResponse(BaseModel):
    id: int
    symbol: str
    name: str
    current_price: float
    is_demo_price: bool
    target_price: float | None
    notes: str
    created_at: datetime
