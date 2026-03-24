from dataclasses import dataclass, field
from uuid import UUID, uuid4


QUIZ_QUESTIONS = {
    "go_to_drink": [
        "Beer", "Wine", "Vodka", "Whiskey", "Tequila",
        "Cocktails", "Rakija", "Whatever's cheapest",
    ],
    "drinks_before_dancing": [
        "1-2", "3-4", "5-6", "Always dancing", "Never dance",
    ],
    "first_beer_time": [
        "Morning", "Afternoon", "Evening",
        "Haven't started", "Never stopped from yesterday",
    ],
    "favorite_activity": [
        "Karaoke", "Philosophy debates", "Texting exes",
        "Cooking", "Fighting", "Crying", "All of the above",
    ],
    "receding_hairline": [
        "Yes, proudly", "In denial", "Not yet", "Bald and beautiful",
    ],
    "drunk_personality": [
        "Happy", "Sad", "Angry", "Sleepy", "Philosophical", "Dancing drunk",
    ],
    "hangover_cure": [
        "More alcohol", "Greasy food", "Suffering",
        "Energy drink", "Sleep", "Prayer",
    ],
    "bar_preference": [
        "Dive bar", "Club", "Pub", "House party",
        "Park bench", "Rooftop bar",
    ],
    "drunk_food": [
        "Pizza", "Kebab", "Burger", "Ramen",
        "Gas station hot dog", "Anything",
    ],
    "getting_home": [
        "Uber", "Walk", "Crawl", "I don't go home",
        "Friend carries me", "Wake up somewhere random",
    ],
    "drunk_texting_score": list(range(1, 11)),  # 1-10
    "one_more_drink": [
        "Always yes", "Depends on tomorrow",
        "Only on weekends", "What kind of question is that",
    ],
}

# Max index for each question (used for vector normalization)
QUIZ_MAX_VALUES = {k: len(v) - 1 for k, v in QUIZ_QUESTIONS.items()}
QUIZ_FIELDS = [k for k in QUIZ_QUESTIONS if k != "drunk_texting_score"]


@dataclass
class DrunkProfile:
    user_id: UUID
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
    drunk_texting_score: int  # 1-10
    one_more_drink: int
    profile_vector: list[float] = field(default_factory=list)
    karaoke_song: str | None = None
    bio: str | None = None
    id: UUID = field(default_factory=uuid4)
