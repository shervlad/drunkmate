from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import and_, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.application.dto.schemas import MatchResponse, MessageResponse, SendMessageRequest
from app.database import get_db
from app.domain.values.similarity import cosine_similarity
from app.infrastructure.models.match_model import MatchModel
from app.infrastructure.models.message_model import MessageModel
from app.infrastructure.models.profile_model import DrunkProfileModel
from app.infrastructure.models.user_model import UserModel
from app.infrastructure.websocket.connection_manager import chat_manager
from app.presentation.auth_utils import get_current_user

router = APIRouter(prefix="/api/matches", tags=["matches"])


@router.get("", response_model=list[MatchResponse])
async def get_matches(
    user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(MatchModel).where(
            and_(
                MatchModel.is_active.is_(True),
                or_(MatchModel.user_a_id == user.id, MatchModel.user_b_id == user.id),
            )
        )
    )
    matches = result.scalars().all()

    response = []
    for m in matches:
        other_id = m.user_b_id if m.user_a_id == user.id else m.user_a_id
        other_result = await db.execute(
            select(UserModel).where(UserModel.id == other_id)
        )
        other = other_result.scalar_one_or_none()
        if not other:
            continue

        # Compute similarity
        sim = 0.0
        if user.profile and other.profile:
            sim = cosine_similarity(user.profile.profile_vector, other.profile.profile_vector)

        response.append(MatchResponse(
            id=m.id,
            other_user_id=other_id,
            other_user_name=other.display_name,
            other_user_avatar=other.avatar_url,
            similarity=round(sim, 3),
            created_at=m.created_at.isoformat(),
        ))

    return response


@router.get("/{match_id}/messages", response_model=list[MessageResponse])
async def get_messages(
    match_id: str,
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify user is part of match
    match_result = await db.execute(select(MatchModel).where(MatchModel.id == match_id))
    match = match_result.scalar_one_or_none()
    if not match or (match.user_a_id != user.id and match.user_b_id != user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match not found")

    result = await db.execute(
        select(MessageModel)
        .where(MessageModel.match_id == match_id)
        .order_by(MessageModel.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    messages = result.scalars().all()

    return [
        MessageResponse(
            id=m.id, match_id=m.match_id, sender_id=m.sender_id,
            content=m.content, created_at=m.created_at.isoformat(),
        )
        for m in reversed(messages)
    ]


@router.post("/{match_id}/messages", response_model=MessageResponse)
async def send_message(
    match_id: str,
    req: SendMessageRequest,
    user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    match_result = await db.execute(select(MatchModel).where(MatchModel.id == match_id))
    match = match_result.scalar_one_or_none()
    if not match or (match.user_a_id != user.id and match.user_b_id != user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match not found")

    msg = MessageModel(match_id=match.id, sender_id=user.id, content=req.content)
    db.add(msg)
    await db.commit()
    await db.refresh(msg)

    # Push via WebSocket to other user
    other_id = match.user_b_id if match.user_a_id == user.id else match.user_a_id
    await chat_manager.send_to_user(str(other_id), {
        "type": "new_message",
        "match_id": str(match.id),
        "message": {
            "id": str(msg.id),
            "sender_id": str(msg.sender_id),
            "content": msg.content,
            "created_at": msg.created_at.isoformat(),
        },
    })

    return MessageResponse(
        id=msg.id, match_id=msg.match_id, sender_id=msg.sender_id,
        content=msg.content, created_at=msg.created_at.isoformat(),
    )
