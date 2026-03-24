import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, SmallInteger, String, Text, func
from sqlalchemy.dialects.postgresql import ARRAY, DOUBLE_PRECISION, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.infrastructure.models.base import Base


class DrunkProfileModel(Base):
    __tablename__ = "drunk_profiles"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    go_to_drink: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    drinks_before_dancing: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    first_beer_time: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    favorite_activity: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    receding_hairline: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    drunk_personality: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    hangover_cure: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    bar_preference: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    drunk_food: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    getting_home: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    drunk_texting_score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    one_more_drink: Mapped[int] = mapped_column(SmallInteger, nullable=False)

    karaoke_song: Mapped[str | None] = mapped_column(String(200), nullable=True)
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)

    profile_vector: Mapped[list[float]] = mapped_column(ARRAY(DOUBLE_PRECISION), nullable=False)

    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    user: Mapped["UserModel"] = relationship(back_populates="profile")
