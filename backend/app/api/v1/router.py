from fastapi import APIRouter

from app.api.v1 import auth, health, portfolios, watchlist

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(portfolios.router)
api_router.include_router(watchlist.router)
