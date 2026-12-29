"""One way to write and say a word from the dictionary."""

from sqlalchemy import Boolean, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from ..database import Base


class DictionaryWord(Base):
    """Reference data from JMdict. A user's own words are entries, and never change with it."""

    __tablename__ = "dictionary_words"
    __table_args__ = (UniqueConstraint("jmdict_id", "written", "kana", name="uq_dictionary_words_word"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    jmdict_id: Mapped[int] = mapped_column(Integer, nullable=False)
    written: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    kana: Mapped[str] = mapped_column(String(100), nullable=False)
    # The kana in English letters, so こーひー also finds コーヒー
    sound: Mapped[str] = mapped_column(String(300), nullable=False, index=True)
    meaning: Mapped[str] = mapped_column(String(300), nullable=False)
    has_kanji: Mapped[bool] = mapped_column(Boolean, nullable=False)
    is_common: Mapped[bool] = mapped_column(Boolean, nullable=False)
    # Words with more meanings are used more, so they come first
    meanings_count: Mapped[int] = mapped_column(Integer, nullable=False)
