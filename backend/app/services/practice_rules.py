"""The rules of the four memory games. Sean decides them in context/GAMES_DESIGN.md."""

LIVES = 3
TURNS = {"calm": 5, "steady": 7, "intense": 10}
RANKS = "SABCDE"


def is_finished(answers: list[bool], turns: int) -> bool:
    """A game ends after the last turn, or as soon as the third life is lost."""

    lost = answers.count(False)
    if lost < LIVES:
        return len(answers) == turns
    return lost == LIVES and not answers[-1] and len(answers) <= turns


def rank_of(answers: list[bool], turns: int) -> str:
    """A win counts the lost lives: S, A or B. A lost game counts the right turns: C, D or E."""

    lost = answers.count(False)
    if lost < LIVES:
        return RANKS[lost]
    # A lost game can have at most this many right turns. Two thirds of it is C, one third is D.
    most, right = turns - LIVES, answers.count(True)
    if right * 3 >= most * 2:
        return "C"
    return "D" if right * 3 >= most else "E"


def is_win(rank: str) -> bool:
    return rank in "SAB"
