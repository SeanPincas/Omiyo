"""Shared Japanese character metadata model."""

from datetime import datetime

from sqlalchemy import JSON, CheckConstraint, DateTime, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from ..database import Base


class CharacterMetadata(Base):
    """Dictionary and writing metadata for a Japanese character."""

    __tablename__ = "character_metadata"
    __table_args__ = (
        UniqueConstraint("character", "script_type", name="uq_character_metadata_character_script"),
        CheckConstraint(
            "script_type IN ('kanji', 'hiragana', 'katakana')",
            name="ck_character_metadata_script_type",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    character: Mapped[str] = mapped_column(String(8), nullable=False, index=True)
    script_type: Mapped[str] = mapped_column(String(20), nullable=False)
    meanings: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    readings: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    radical: Mapped[str | None] = mapped_column(String(8), nullable=True)
    stroke_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    jlpt_level: Mapped[int | None] = mapped_column(Integer, nullable=True)
    stroke_data: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    source: Mapped[str] = mapped_column(String(100), nullable=False)
    source_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    fetched_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
