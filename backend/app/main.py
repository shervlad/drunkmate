import asyncio
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.infrastructure.models import Base
from app.database import engine
from app.infrastructure.services.proximity_monitor import run_proximity_monitor
from app.presentation.routes import auth, discover, heatmap, location, matches, profile, swipe
from app.presentation.websockets import chat_ws, proximity_ws

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="DrunkMate API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# REST routes
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(location.router)
app.include_router(discover.router)
app.include_router(swipe.router)
app.include_router(matches.router)
app.include_router(heatmap.router)

# WebSocket routes
app.include_router(chat_ws.router)
app.include_router(proximity_ws.router)


@app.on_event("startup")
async def startup():
    # Create all tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database tables created/verified")

    # Start proximity monitor as background task
    asyncio.create_task(run_proximity_monitor())
    logger.info("DrunkMate API started")


@app.get("/health")
async def health():
    return {"status": "ok", "service": "drunkmate"}
