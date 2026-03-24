import math

from app.domain.entities.profile import QUIZ_MAX_VALUES


def compute_profile_vector(answers: dict) -> list[float]:
    """Normalize quiz answers into a [0,1] vector for similarity comparison."""
    vector = []
    for key, max_val in QUIZ_MAX_VALUES.items():
        if key == "drunk_texting_score":
            # drunk_texting_score is 1-10, normalize to [0,1]
            vector.append((answers[key] - 1) / 9.0)
        else:
            vector.append(answers[key] / max_val if max_val > 0 else 0.0)
    return vector


def cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    """Compute cosine similarity between two profile vectors. Returns 0.0 to 1.0."""
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    mag_a = math.sqrt(sum(a * a for a in vec_a))
    mag_b = math.sqrt(sum(b * b for b in vec_b))
    if mag_a == 0 or mag_b == 0:
        return 0.0
    return dot / (mag_a * mag_b)
