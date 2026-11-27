# Day 2 — Portfolio Management, Transactions & Watchlist

## Objectives Completed
1. **Database Models (`backend/app/models/`)**:
   - Added `Portfolio`, `Holding`, and `Transaction` in `portfolio.py` with user ownership and cascade delete.
   - Added `WatchlistItem` in `watchlist.py`.
2. **Portfolio Valuation & Math (`backend/app/services/`)**:
   - Implemented `portfolio_math.py` for total invested, market value, unrealized P&L, return %, holding weights, asset allocation breakdown, and chronological realized P&L from `BUY`/`SELL` transactions.
   - Implemented `market_prices.py` with explicit `is_demo_price` disclosure when a custom market price is not provided.
3. **API Endpoints (`backend/app/api/v1/`)**:
   - `portfolios.py`: Portfolio CRUD, Holdings add/update/delete, and `BUY`/`SELL` transaction recording with oversell protection.
   - `watchlist.py`: Watchlist list, add (with duplicate check), and delete.
4. **Frontend UI (`frontend/src/app/`)**:
   - Built `/portfolio` with Portfolio selector, KPI cards, demo-price disclosure banner, Add Holding modal, Buy/Sell Transaction modal, Holdings table with weights, Asset Allocation bars, and Recent Transactions.
   - Built `/watchlist` with ticker addition, target price tracking, and removal.
   - Wired `/dashboard` KPI cards to real portfolio and watchlist totals.

## Verification
- Backend `pytest`: Verified portfolio CRUD, holdings, realized/unrealized P&L, oversell validation (`400`), user isolation (`404`), and watchlist CRUD (`409` duplicate check).
- Frontend `npm run build`: Verified TypeScript types and Next.js App Router production build.

## Next: Day 3
- Build **Market Explorer** (stock search, quotes, historical data, stock comparison) and **Portfolio Analytics** (interactive charts, concentration, volatility, drawdown).
