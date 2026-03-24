from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect

from app.infrastructure.models.message_model import MessageModel
from app.infrastructure.models.match_model import MatchModel
from app.infrastructure.websocket.connection_manager import chat_manager
from app.database import async_session
from app.presentation.auth_utils import ALGORITHM
from app.config import settings
from jose import JWTError, jwt
from sqlalchemy import select, and_, or_

router = APIRouter()


async def _get_user_id_from_token(token: str) -> str | None:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None


@router.websocket("/ws/chat/{match_id}")
async def chat_websocket(match_id: str, websocket: WebSocket, token: str = ""):
    user_id = await _get_user_id_from_token(token)
    if not user_id:
        await websocket.close(code=4001)
        return

    # Verify user is part of match
    async with async_session() as db:
        result = await db.execute(select(MatchModel).where(MatchModel.id == match_id))
        match = result.scalar_one_or_none()
        if not match or (str(match.user_a_id) != user_id and str(match.user_b_id) != user_id):
            await websocket.close(code=4003)
            return

    await chat_manager.connect(user_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            content = data.get("content", "").strip()
            if not content:
                continue

            async with async_session() as db:
                msg = MessageModel(match_id=match_id, sender_id=user_id, content=content)
                db.add(msg)
                await db.commit()
                await db.refresh(msg)

            # Broadcast to both participants
            payload = {
                "type": "new_message",
                "match_id": match_id,
                "message": {
                    "id": str(msg.id),
                    "sender_id": str(msg.sender_id),
                    "content": msg.content,
                    "created_at": msg.created_at.isoformat(),
                },
            }
            await chat_manager.send_to_user(user_id, payload)

            other_id = str(match.user_b_id) if str(match.user_a_id) == user_id else str(match.user_a_id)
            await chat_manager.send_to_user(other_id, payload)

    except WebSocketDisconnect:
        chat_manager.disconnect(user_id, websocket)
