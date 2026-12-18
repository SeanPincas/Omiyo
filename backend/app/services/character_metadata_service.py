"""Character metadata persistence and lookup logic."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models.character_metadata import CharacterMetadata
from ..schemas.character_metadata import CharacterMetadataCreate


def get_character_metadata(db: Session, character: str) -> CharacterMetadata | None:
    """Find shared metadata for one character."""

    return db.scalar(select(CharacterMetadata).where(CharacterMetadata.character == character))


def save_character_metadata(db: Session, payload: CharacterMetadataCreate) -> CharacterMetadata:
    """Persist provider metadata for later reuse."""

    existing = db.scalar(
        select(CharacterMetadata).where(
            CharacterMetadata.character == payload.character,
            CharacterMetadata.script_type == payload.script_type,
        )
    )
    metadata = existing or CharacterMetadata()
    for key, value in payload.model_dump().items():
        setattr(metadata, key, value)
    db.add(metadata)
    db.commit()
    db.refresh(metadata)
    return metadata
