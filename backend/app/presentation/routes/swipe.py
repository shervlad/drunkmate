import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.application.dto.schemas import SwipeRequest, SwipeResponse
from app.database import get_db
from app.infrastructure.models.match_model import MatchModel
from app.infrastructure.models.swipe_model import SwipeModel
from app.infrastructure.models.user_model import UserModel
from app.presentation.auth_utils import get_current_user

router = APIRouter(prefix="/api/swipe", tags=["swipe"])


@router.post("", response_model=SwipeResponse)
async def swipe(
    req: SwipeRequest,
    user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if req.target_user_id == user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot swipe on yourself")

    # Check not already swiped
    existing = await db.execute(
        select(SwipeModel).where(
            and_(SwipeModel.swiper_id == user.id, SwipeModel.swiped_id == req.target_user_id)
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already swiped on this user")

    # Record swipe
    swipe = SwipeModel(swiper_id=user.id, swiped_id=req.target_user_id, direction=req.direction)
    db.add(swipe)

    matched = False
    match_id = None

    if req.direction == "right":
        # Check if other user also swiped right on us
        reverse = await db.execute(
            select(SwipeModel).where(
                and_(
                    SwipeModel.swiper_id == req.target_user_id,
                    SwipeModel.swiped_id == user.id,
                    SwipeModel.direction == "right",
                )
            )
        )
        if reverse.scalar_one_or_none():
            # Create match with canonical ordering
            a, b = sorted([user.id, req.target_user_id])
            match = MatchModel(user_a_id=a, user_b_id=b)
            db.add(match)
            matched = True
            match_id = match.id

    await db.commit()
    return SwipeResponse(matched=matched, match_id=match_id)
