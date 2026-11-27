"""Reference price lookup with explicit demo-data disclosure."""

DEMO_REFERENCE_PRICES: dict[str, tuple[float, str]] = {
    "AAPL": (228.50, "Apple Inc."),
    "MSFT": (418.20, "Microsoft Corp."),
    "GOOGL": (176.40, "Alphabet Inc."),
    "AMZN": (205.80, "Amazon.com Inc."),
    "NVDA": (138.60, "NVIDIA Corp."),
    "META": (582.10, "Meta Platforms Inc."),
    "TSLA": (338.90, "Tesla Inc."),
    "SPY": (592.30, "SPDR S&P 500 ETF Trust"),
    "QQQ": (504.15, "Invesco QQQ Trust"),
    "VOO": (543.80, "Vanguard S&P 500 ETF"),
    "VTI": (291.40, "Vanguard Total Stock Market ETF"),
    "BND": (72.60, "Vanguard Total Bond Market ETF"),
    "BTC": (94500.00, "Bitcoin"),
    "ETH": (3320.00, "Ethereum"),
}


def get_reference_price(symbol: str, fallback_price: float | None = None) -> tuple[float, str, bool]:
    """Return (price, company_name, is_demo_price) for a ticker symbol."""
    normalized = symbol.strip().upper()
    if normalized in DEMO_REFERENCE_PRICES:
        price, name = DEMO_REFERENCE_PRICES[normalized]
        return price, name, True
    return float(fallback_price if fallback_price is not None else 100.0), normalized, True
