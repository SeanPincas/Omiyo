"""Tests for temporary memory-game behavior and privacy boundaries."""

from app.services.ephemeral_game_service import public_cards, rating_for


def _cards(*correct: bool) -> list[dict]:
    return [{"position": index, "correct": value} for index, value in enumerate(correct)]


def test_rating_uses_qualitative_letter_levels() -> None:
    # Ratings are qualitative feedback; the numeric ratio never leaves the service.
    assert rating_for(_cards(*([True] * 10))) == "S"
    assert rating_for(_cards(*([True] * 8 + [False] * 2))) == "A"
    assert rating_for(_cards(*([True] * 7 + [False] * 3))) == "B"
    assert rating_for(_cards(*([True] * 6 + [False] * 4))) == "C"
    assert rating_for(_cards(*([True] * 4 + [False] * 6))) == "D"
    assert rating_for(_cards(*([False] * 10))) == "E"


def test_public_cards_never_expose_expected_answers_or_results() -> None:
    # The initial card response must not reveal answer state to the frontend.
    cards = public_cards(
        [
            {
                "position": 0,
                "entry_id": 10,
                "prompt": "犬",
                "answer_type": "meaning",
                "answer": "dog",
                "answered": True,
                "correct": True,
            }
        ]
    )

    assert cards == [{"position": 0, "entry_id": 10, "prompt": "犬", "answer_type": "meaning"}]
