from dataclasses import dataclass, field
from datetime import datetime
from uuid import UUID, uuid4


@dataclass
class User:
    phone_number: str
    display_name: str
    id: UUID = field(default_factory=uuid4)
    avatar_url: str | None = None
    is_active: bool = True
    created_at: datetime = field(default_factory=datetime.utcnow)
