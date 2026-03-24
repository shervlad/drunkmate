from uuid import UUID

from pydantic import BaseModel, Field


# Auth
class RegisterRequest(BaseModel):
    phone_number: str = Field(min_length=3, max_length=20)
    display_name: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=4)


class LoginRequest(BaseModel):
    phone_number: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# Profile
class QuizSubmission(BaseModel):
    go_to_drink: int = Field(ge=0, le=7)
    drinks_before_dancing: int = Field(ge=0, le=4)
    first_beer_time: int = Field(ge=0, le=4)
    favorite_activity: int = Field(ge=0, le=6)
    receding_hairline: int = Field(ge=0, le=3)
    drunk_personality: int = Field(ge=0, le=5)
    hangover_cure: int = Field(ge=0, le=5)
    bar_preference: int = Field(ge=0, le=5)
    drunk_food: int = Field(ge=0, le=5)
    getting_home: int = Field(ge=0, le=5)
    drunk_texting_score: int = Field(ge=1, le=10)
    one_more_drink: int = Field(ge=0, le=3)
    karaoke_song: str | None = None
    bio: str | None = None


class ProfileResponse(BaseModel):
    id: UUID
    user_id: UUID
    display_name: str
    avatar_url: str | None = None
    go_to_drink: int
    drinks_before_dancing: int
    first_beer_time: int
    favorite_activity: int
    receding_hairline: int
    drunk_personality: int
    hangover_cure: int
    bar_preference: int
    drunk_food: int
    getting_home: int
    drunk_texting_score: int
    one_more_drink: int
    karaoke_song: str | None = None
    bio: str | None = None
    similarity: float | None = None
    distance_m: float | None = None


# Swipe
class SwipeRequest(BaseModel):
    target_user_id: UUID
    direction: str = Field(pattern="^(left|right)$")


class SwipeResponse(BaseModel):
    matched: bool
    match_id: UUID | None = None


# Location
class LocationUpdate(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


# Match
class MatchResponse(BaseModel):
    id: UUID
    other_user_id: UUID
    other_user_name: str
    other_user_avatar: str | None = None
    similarity: float
    created_at: str


# Message
class SendMessageRequest(BaseModel):
    content: str = Field(min_length=1, max_length=2000)


class MessageResponse(BaseModel):
    id: UUID
    match_id: UUID
    sender_id: UUID
    content: str
    created_at: str


# Heatmap
class HeatmapPoint(BaseModel):
    latitude: float
    longitude: float
    weight: float  # drunk count * similarity
    count: int


class QuizQuestionsResponse(BaseModel):
    questions: dict
