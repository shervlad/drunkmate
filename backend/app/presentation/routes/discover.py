from fastapi import APIRouter, Depends, Query
from geoalchemy2.functions import ST_DWithin, ST_Distance, ST_MakePoint, ST_SetSRID
from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.application.dto.schemas import ProfileResponse
from app.config import settings
from app.database import get_db
from app.domain.values.similarity import cosine_similarity
from app.infrastructure.models.location_model import UserLocationModel
from app.infrastructure.models.profile_model import DrunkProfileModel
from app.infrastructure.models.user_model import UserModel
from app.infrastructure.models.swipe_model import SwipeModel
from app.presentation.auth_utils import get_current_user

router = APIRouter(prefix="/api/discover", tags=["discover"])


@router.get("", response_model=list[ProfileResponse])
async def discover(
    latitude: float = Query(ge=-90, le=90),
    longitude: float = Query(ge=-180, le=180),
    user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not user.profile:
        return []

    my_vector = user.profile.profile_vector
    my_point = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)

    # Subquery: users already swiped on
    swiped_subq = select(SwipeModel.swiped_id).where(SwipeModel.swiper_id == user.id).scalar_subquery()

    query = (
        select(
            UserModel,
            DrunkProfileModel,
            ST_Distance(UserLocationModel.location, my_point).label("distance_m"),
        )
        .join(DrunkProfileModel, DrunkProfileModel.user_id == UserModel.id)
        .join(UserLocationModel, UserLocationModel.user_id == UserModel.id)
        .where(
            and_(
                UserModel.id != user.id,
                UserModel.is_active.is_(True),
                ST_DWithin(UserLocationModel.location, my_point, settings.discovery_radius_meters),
                UserModel.id.not_in(swiped_subq),
            )
        )
        .order_by("distance_m")
        .limit(50)
    )

    result = await db.execute(query)
    rows = result.all()

    cards = []
    for u, p, dist in rows:
        sim = cosine_similarity(my_vector, p.profile_vector)
        cards.append(ProfileResponse(
            id=p.id, user_id=p.user_id, display_name=u.display_name,
            avatar_url=u.avatar_url,
            go_to_drink=p.go_to_drink, drinks_before_dancing=p.drinks_before_dancing,
            first_beer_time=p.first_beer_time, favorite_activity=p.favorite_activity,
            receding_hairline=p.receding_hairline, drunk_personality=p.drunk_personality,
            hangover_cure=p.hangover_cure, bar_preference=p.bar_preference,
            drunk_food=p.drunk_food, getting_home=p.getting_home,
            drunk_texting_score=p.drunk_texting_score, one_more_drink=p.one_more_drink,
            karaoke_song=p.karaoke_song, bio=p.bio,
            similarity=round(sim, 3),
            distance_m=round(float(dist), 1),
        ))

    # Sort by similarity descending
    cards.sort(key=lambda c: c.similarity or 0, reverse=True)
    return cards[:20]
