"""Background asyncio task: checks for nearby similar drunks and sends WebSocket alerts."""
import asyncio
import logging

from app.config import settings
from app.domain.values.similarity import cosine_similarity
from app.infrastructure.services.redis_location import (
    get_nearby_users,
    get_profile_vector,
    has_proximity_cooldown,
    set_proximity_cooldown,
)
from app.infrastructure.websocket.connection_manager import proximity_manager

logger = logging.getLogger(__name__)


async def _check_proximity_for_user(user_id: str, lat: float, lng: float) -> None:
    my_vector = await get_profile_vector(user_id)
    if not my_vector:
        return

    nearby = await get_nearby_users(lat, lng, settings.proximity_radius_meters)
    for candidate in nearby:
        other_id = candidate["user_id"]
        if other_id == user_id:
            continue

        other_vector = await get_profile_vector(other_id)
        if not other_vector:
            continue

        sim = cosine_similarity(my_vector, other_vector)
        if sim < settings.proximity_similarity_threshold:
            continue

        if await has_proximity_cooldown(user_id, other_id):
            continue

        await set_proximity_cooldown(user_id, other_id)
        await proximity_manager.send_to_user(user_id, {
            "type": "nearby_drunk",
            "user_id": other_id,
            "similarity": round(sim, 3),
            "distance_m": round(candidate["distance_m"], 1),
            "message": f"A {round(sim * 100)}% kindred drunk is {round(candidate['distance_m'])}m away!",
        })


async def run_proximity_monitor() -> None:
    """Runs every 10 seconds. Checks all online users for nearby similar drunks."""
    from app.infrastructure.services.redis_location import redis_client, GEO_KEY

    logger.info("Proximity monitor started")
    while True:
        try:
            # Get all users with known locations from Redis
            members = await redis_client.zrange(GEO_KEY, 0, -1)
            for user_id in members:
                if not proximity_manager.is_online(user_id):
                    continue
                pos = await redis_client.geopos(GEO_KEY, user_id)
                if not pos or not pos[0]:
                    continue
                lng, lat = pos[0]
                await _check_proximity_for_user(user_id, float(lat), float(lng))
        except Exception as e:
            logger.error(f"Proximity monitor error: {e}")

        await asyncio.sleep(10)
