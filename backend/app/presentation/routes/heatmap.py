from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query
from geoalchemy2.functions import ST_DWithin, ST_MakePoint, ST_SetSRID, ST_X, ST_Y, ST_SnapToGrid
from sqlalchemy import cast, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from geoalchemy2 import Geometry

from app.application.dto.schemas import HeatmapPoint
from app.config import settings
from app.database import get_db
from app.domain.values.similarity import cosine_similarity
from app.infrastructure.models.location_model import LocationCheckinModel
from app.infrastructure.models.user_model import UserModel
from app.presentation.auth_utils import get_current_user

router = APIRouter(prefix="/api/heatmap", tags=["heatmap"])


@router.get("", response_model=list[HeatmapPoint])
async def get_heatmap(
    latitude: float = Query(ge=-90, le=90),
    longitude: float = Query(ge=-180, le=180),
    user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not user.profile:
        return []

    my_vector = user.profile.profile_vector
    my_point = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)

    # Fetch recent checkins within radius
    result = await db.execute(
        select(
            LocationCheckinModel.profile_vector,
            ST_X(cast(LocationCheckinModel.location, Geometry)).label("lng"),
            ST_Y(cast(LocationCheckinModel.location, Geometry)).label("lat"),
        )
        .where(
            LocationCheckinModel.created_at > week_ago,
            ST_DWithin(LocationCheckinModel.location, my_point, settings.heatmap_radius_meters),
        )
    )
    rows = result.all()

    # Grid-snap and aggregate in Python for simplicity
    grid_size = 0.001  # ~100m

    def snap(val: float) -> float:
        return round(val / grid_size) * grid_size

    cells: dict[tuple[float, float], list[float]] = {}
    for vector, lng, lat in rows:
        key = (snap(float(lat)), snap(float(lng)))
        sim = cosine_similarity(my_vector, vector)
        cells.setdefault(key, []).append(sim)

    points = []
    for (lat, lng), sims in cells.items():
        if len(sims) >= 2:  # Only show clusters
            avg_sim = sum(sims) / len(sims)
            points.append(HeatmapPoint(
                latitude=lat,
                longitude=lng,
                weight=len(sims) * avg_sim,
                count=len(sims),
            ))

    points.sort(key=lambda p: p.weight, reverse=True)
    return points[:100]
