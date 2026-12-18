"""Shared character metadata lookup routes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ...database import get_db
from ...models.character_metadata import CharacterMetadata
from ...schemas.character_metadata import CharacterMetadataResponse
from ...services.character_metadata_service import get_character_metadata

router = APIRouter(prefix="/japanese/characters")


@router.get("/{character}", response_model=CharacterMetadataResponse)
def get_character(character: str, db: Session = Depends(get_db)) -> CharacterMetadata:
    """Return stored metadata or a clear not-found response."""

    metadata = get_character_metadata(db, character)
    if metadata is None:
        raise HTTPException(status_code=404, detail="Character metadata is not available.")
    return metadata
