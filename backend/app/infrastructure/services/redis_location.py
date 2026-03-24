import json

import redis.asyncio as redis

from app.config import settings

redis_client = redis.from_url(settings.redis_url, decode_responses=True)

GEO_KEY = "drunkmate:locations"
VECTOR_KEY_PREFIX = "drunkmate:vector:"
COOLDOWN_KEY_PREFIX = "drunkmate:proximity_cooldown:"


async def update_user_location(user_id: str, lat: float, lng: float) -> None:
    await redis_client.geoadd(GEO_KEY, (lng, lat, user_id))


async def cache_profile_vector(user_id: str, vector: list[float]) -> None:
    await redis_client.set(f"{VECTOR_KEY_PREFIX}{user_id}", json.dumps(vector))


async def get_profile_vector(user_id: str) -> list[float] | None:
    data = await redis_client.get(f"{VECTOR_KEY_PREFIX}{user_id}")
    return json.loads(data) if data else None


async def get_nearby_users(lat: float, lng: float, radius_m: float) -> list[dict]:
    """Returns list of {user_id, distance, lng, lat} for users within radius."""
    results = await redis_client.georadius(
        GEO_KEY, lng, lat, radius_m, unit="m",
        withcoord=True, withdist=True,
    )
    nearby = []
    for member, dist, (member_lng, member_lat) in results:
        nearby.append({
            "user_id": member,
            "distance_m": float(dist),
            "latitude": float(member_lat),
            "longitude": float(member_lng),
        })
    return nearby


async def set_proximity_cooldown(user_a: str, user_b: str) -> None:
    pair = ":".join(sorted([user_a, user_b]))
    await redis_client.setex(
        f"{COOLDOWN_KEY_PREFIX}{pair}",
        settings.proximity_cooldown_minutes * 60,
        "1",
    )


async def has_proximity_cooldown(user_a: str, user_b: str) -> bool:
    pair = ":".join(sorted([user_a, user_b]))
    return await redis_client.exists(f"{COOLDOWN_KEY_PREFIX}{pair}") > 0
