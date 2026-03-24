from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.application.dto.schemas import ProfileResponse, QuizQuestionsResponse, QuizSubmission
from app.database import get_db
from app.domain.entities.profile import QUIZ_QUESTIONS
from app.domain.values.similarity import compute_profile_vector
from app.infrastructure.models.profile_model import DrunkProfileModel
from app.infrastructure.models.user_model import UserModel
from app.infrastructure.services.redis_location import cache_profile_vector
from app.presentation.auth_utils import get_current_user

router = APIRouter(prefix="/api/profile", tags=["profile"])


@router.get("/questions", response_model=QuizQuestionsResponse)
async def get_quiz_questions():
    return QuizQuestionsResponse(questions=QUIZ_QUESTIONS)


@router.get("/me", response_model=ProfileResponse | None)
async def get_my_profile(user: UserModel = Depends(get_current_user)):
    if not user.profile:
        return None
    p = user.profile
    return ProfileResponse(
        id=p.id, user_id=p.user_id, display_name=user.display_name,
        avatar_url=user.avatar_url,
        go_to_drink=p.go_to_drink, drinks_before_dancing=p.drinks_before_dancing,
        first_beer_time=p.first_beer_time, favorite_activity=p.favorite_activity,
        receding_hairline=p.receding_hairline, drunk_personality=p.drunk_personality,
        hangover_cure=p.hangover_cure, bar_preference=p.bar_preference,
        drunk_food=p.drunk_food, getting_home=p.getting_home,
        drunk_texting_score=p.drunk_texting_score, one_more_drink=p.one_more_drink,
        karaoke_song=p.karaoke_song, bio=p.bio,
    )


@router.post("/quiz", response_model=ProfileResponse)
async def submit_quiz(
    quiz: QuizSubmission,
    user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    answers = quiz.model_dump(exclude={"karaoke_song", "bio"})
    vector = compute_profile_vector(answers)

    if user.profile:
        profile = user.profile
        for key, val in answers.items():
            setattr(profile, key, val)
        profile.karaoke_song = quiz.karaoke_song
        profile.bio = quiz.bio
        profile.profile_vector = vector
    else:
        profile = DrunkProfileModel(
            user_id=user.id,
            **answers,
            karaoke_song=quiz.karaoke_song,
            bio=quiz.bio,
            profile_vector=vector,
        )
        db.add(profile)

    await db.commit()
    await db.refresh(profile)

    # Cache vector in Redis for proximity checks
    await cache_profile_vector(str(user.id), vector)

    return ProfileResponse(
        id=profile.id, user_id=profile.user_id, display_name=user.display_name,
        avatar_url=user.avatar_url,
        go_to_drink=profile.go_to_drink, drinks_before_dancing=profile.drinks_before_dancing,
        first_beer_time=profile.first_beer_time, favorite_activity=profile.favorite_activity,
        receding_hairline=profile.receding_hairline, drunk_personality=profile.drunk_personality,
        hangover_cure=profile.hangover_cure, bar_preference=profile.bar_preference,
        drunk_food=profile.drunk_food, getting_home=profile.getting_home,
        drunk_texting_score=profile.drunk_texting_score, one_more_drink=profile.one_more_drink,
        karaoke_song=profile.karaoke_song, bio=profile.bio,
    )
