from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.db.session import Base, engine
from app.models import portfolio as _portfolio_models  # noqa: F401
from app.models import user as _user_models  # noqa: F401
from app.models import watchlist as _watchlist_models  # noqa: F401


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize database tables on startup."""
    Base.metadata.create_all(bind=engine)
    yield


def create_app() -> FastAPI:
    """Create and configure the Quantis FastAPI application."""
    settings = get_settings()
    app = FastAPI(
        title=f"{settings.APP_NAME} API",
        description=f"{settings.APP_NAME} — {settings.APP_TAGLINE}",
        version=settings.APP_VERSION,
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(api_router, prefix="/api/v1")
    return app


app = create_app()
