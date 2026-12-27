"""Tests for the rules that decide whether a game answer is correct."""

import pytest

from app.services.game_answer_service import is_correct


@pytest.mark.parametrize(
    ("answer", "meaning"),
    [
        ("dog", "dog"),
        ("dog", "dog, hound"),
        ("hound", "dog, hound"),
        ("hound", "dog; hound"),
        ("hound", "dog/hound"),
        ("hound, dog", "dog, hound"),
        ("dog, hound", "dog, hound"),
        ("  A   Dog ", "dog"),
        ("dog", "the dog"),
        ("eat", "to eat"),
        ("to eat", "eat"),
        ("ｄｏｇ", "dog"),
        ("to", "to"),
        ("set meal", "Set  Meal"),
    ],
)
def test_fair_meanings_are_accepted(answer, meaning) -> None:
    assert is_correct(answer, meaning, "meaning")


@pytest.mark.parametrize(
    ("answer", "meaning"),
    [
        ("do", "dog, hound"),
        ("dogs", "dog"),
        ("cat", "dog, hound"),
        ("dog, cat", "dog, hound"),
        ("", "dog"),
        (",", "dog, hound"),
        ("the", "the dog"),
        ("meal", "set meal"),
    ],
)
def test_other_meanings_are_wrong(answer, meaning) -> None:
    assert not is_correct(answer, meaning, "meaning")


@pytest.mark.parametrize(
    ("answer", "expected", "answer_type", "correct"),
    [
        ("いぬ", "いぬ", "hiragana", True),
        (" いぬ　", "いぬ", "hiragana", True),
        ("いね", "いぬ", "hiragana", False),
        ("イヌ", "いぬ", "hiragana", False),
        ("INU", "inu", "romaji", True),
        ("in", "inu", "romaji", False),
        ("food & drinks", "Food & Drinks", "category", True),
        ("Food", "Food, Drinks", "category", False),
        ("a", "the a", "romaji", False),
    ],
)
def test_other_answers_must_be_exact(answer, expected, answer_type, correct) -> None:
    assert is_correct(answer, expected, answer_type) is correct
