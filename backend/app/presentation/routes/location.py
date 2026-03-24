from fastapi import APIRouter, Depends
from geoalchemy2.functions import ST_MakePoint, ST_SetSRID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.application.dto.schemas import LocationUpdate
from app.database import get_db
from app.infrastructure.models.location_model import LocationCheckinModel, UserLocationModel
from app.infrastructure.models.user_model import UserModel
from app.infrastructure.services.redis_location import update_user_location
from app.presentation.auth_utils import get_current_user

router = APIRouter(prefix="/api/location", tags=["location"])


@router.post("")
async def update_location(
    loc: LocationUpdate,
    user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    point = ST_SetSRID(ST_MakePoint(loc.longitude, loc.latitude), 4326)

    # Upsert user location in PostGIS
    result = await db.execute(
        select(UserLocationModel).where(UserLocationModel.user_id == user.id)
    )
    existing = result.scalar_one_or_none()
    if existing:
        existing.location = point
    else:
        db.add(UserLocationModel(user_id=user.id, location=point))

    # Add checkin for heatmap (only if user has a profile)
    if user.profile:
        db.add(LocationCheckinModel(
            user_id=user.id,
            location=point,
            profile_vector=user.profile.profile_vector,
        ))

    await db.commit()

    # Update Redis for real-time proximity
    await update_user_location(str(user.id), loc.latitude, loc.longitude)

    return {"status": "ok"}
