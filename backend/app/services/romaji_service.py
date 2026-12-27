"""Deterministic kana-to-romaji conversion using Modified Hepburn conventions."""

from .japanese_text_service import normalize_japanese_text

KANA_TO_ROMAJI = {
    "あ": "a", "い": "i", "う": "u", "え": "e", "お": "o",
    "か": "ka", "き": "ki", "く": "ku", "け": "ke", "こ": "ko",
    "さ": "sa", "し": "shi", "す": "su", "せ": "se", "そ": "so",
    "た": "ta", "ち": "chi", "つ": "tsu", "て": "te", "と": "to",
    "な": "na", "に": "ni", "ぬ": "nu", "ね": "ne", "の": "no",
    "は": "ha", "ひ": "hi", "ふ": "fu", "へ": "he", "ほ": "ho",
    "ま": "ma", "み": "mi", "む": "mu", "め": "me", "も": "mo",
    "や": "ya", "ゆ": "yu", "よ": "yo",
    "ら": "ra", "り": "ri", "る": "ru", "れ": "re", "ろ": "ro",
    "わ": "wa", "を": "wo", "ん": "n",
    "が": "ga", "ぎ": "gi", "ぐ": "gu", "げ": "ge", "ご": "go",
    "ざ": "za", "じ": "ji", "ず": "zu", "ぜ": "ze", "ぞ": "zo",
    "だ": "da", "ぢ": "ji", "づ": "zu", "で": "de", "ど": "do",
    "ば": "ba", "び": "bi", "ぶ": "bu", "べ": "be", "ぼ": "bo",
    "ぱ": "pa", "ぴ": "pi", "ぷ": "pu", "ぺ": "pe", "ぽ": "po",
    "きゃ": "kya", "きゅ": "kyu", "きょ": "kyo",
    "しゃ": "sha", "しゅ": "shu", "しょ": "sho",
    "ちゃ": "cha", "ちゅ": "chu", "ちょ": "cho",
    "にゃ": "nya", "にゅ": "nyu", "にょ": "nyo",
    "ひゃ": "hya", "ひゅ": "hyu", "ひょ": "hyo",
    "みゃ": "mya", "みゅ": "myu", "みょ": "myo",
    "りゃ": "rya", "りゅ": "ryu", "りょ": "ryo",
    "ぎゃ": "gya", "ぎゅ": "gyu", "ぎょ": "gyo",
    "じゃ": "ja", "じゅ": "ju", "じょ": "jo",
    "びゃ": "bya", "びゅ": "byu", "びょ": "byo",
    "ぴゃ": "pya", "ぴゅ": "pyu", "ぴょ": "pyo",
    "う゛": "vu", "ゔ": "vu",
    # Loanword sounds, written with a small vowel.
    "ふぁ": "fa", "ふぃ": "fi", "ふぇ": "fe", "ふぉ": "fo", "ふゅ": "fyu",
    "てぃ": "ti", "でぃ": "di", "とぅ": "tu", "どぅ": "du", "てゅ": "tyu", "でゅ": "dyu",
    "しぇ": "she", "じぇ": "je", "ちぇ": "che", "いぇ": "ye",
    "うぃ": "wi", "うぇ": "we", "うぉ": "wo",
    "ゔぁ": "va", "ゔぃ": "vi", "ゔぇ": "ve", "ゔぉ": "vo", "ゔゅ": "vyu",
    "つぁ": "tsa", "つぃ": "tsi", "つぇ": "tse", "つぉ": "tso",
    "くぁ": "kwa", "くぃ": "kwi", "くぇ": "kwe", "くぉ": "kwo", "ぐぁ": "gwa",
    # On its own, a small vowel only lengthens the sound: ねぇ.
    "ぁ": "a", "ぃ": "i", "ぅ": "u", "ぇ": "e", "ぉ": "o",
}


def _to_hiragana(character: str) -> str:
    """Convert a Katakana character to its Hiragana equivalent."""

    codepoint = ord(character)
    if 0x30A1 <= codepoint <= 0x30F6:
        return chr(codepoint - 0x60)
    return character


def _lookup_syllable(text: str, index: int) -> tuple[str | None, int]:
    """Read the longest kana syllable starting at an index."""

    for length in (2, 1):
        candidate = "".join(_to_hiragana(char) for char in text[index : index + length])
        if candidate in KANA_TO_ROMAJI:
            return KANA_TO_ROMAJI[candidate], length
    return None, 0


def kana_to_romaji(value: str | None) -> str | None:
    """Convert Hiragana or Katakana text to romaji without translating kanji."""

    text = normalize_japanese_text(value)
    if text is None:
        return None

    result: list[str] = []
    index = 0
    geminate = False
    while index < len(text):
        character = text[index]
        if character == "っ" or character == "ッ":
            geminate = True
            index += 1
            continue
        if character == "ー":
            previous = result[-1] if result else ""
            vowel = next((letter for letter in reversed(previous) if letter in "aeiou"), "")
            if vowel:
                result.append(vowel)
            index += 1
            continue
        syllable, length = _lookup_syllable(text, index)
        if syllable is None:
            result.append(character)
            index += 1
            geminate = False
            continue
        if character == "ん" or character == "ン":
            next_syllable, _ = _lookup_syllable(text, index + length)
            if next_syllable and next_syllable[0] in "aiueoy":
                syllable = "n'"
        if geminate and syllable:
            syllable = ("t" if syllable.startswith("ch") else syllable[0]) + syllable
        result.append(syllable)
        index += length
        geminate = False
    return "".join(result)
