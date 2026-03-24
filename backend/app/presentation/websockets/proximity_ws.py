from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.config import settings
from app.infrastructure.websocket.connection_manager import proximity_manager
from app.presentation.auth_utils import ALGORITHM
from jose import JWTError, jwt

router = APIRouter()


async def _get_user_id_from_token(token: str) -> str | None:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None


@router.websocket("/ws/proximity")
async def proximity_websocket(websocket: WebSocket, token: str = ""):
    user_id = await _get_user_id_from_token(token)
    if not user_id:
        await websocket.close(code=4001)
        return

    await proximity_manager.connect(user_id, websocket)
    try:
        while True:
            # Keep connection alive; server pushes alerts
            await websocket.receive_text()
    except WebSocketDisconnect:
        proximity_manager.disconnect(user_id, websocket)
