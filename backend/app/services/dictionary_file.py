"""The JMdict file: where it is, and how it is read."""

import io
import json
import re
import zipfile
from collections.abc import Iterator
from pathlib import Path

import httpx

# Kept beside the code, so a new database fills itself without the internet. Not in Git.
LOCAL_FILE = Path(__file__).resolve().parents[2] / "data" / "jmdict-eng.json.zip"
RELEASE = "https://api.github.com/repos/scriptin/jmdict-simplified/releases/latest"
# Not "jmdict-eng-common", which has only the 22,000 most used words
FILE_NAME = re.compile(r"jmdict-eng-\d.*\.zip")


def download() -> None:
    """Get the newest file and keep it."""

    with httpx.Client(follow_redirects=True, timeout=300) as web:
        release = web.get(RELEASE)
        release.raise_for_status()
        address = next(
            asset["browser_download_url"]
            for asset in release.json()["assets"]
            if FILE_NAME.fullmatch(asset["name"])
        )
        file = web.get(address)
        file.raise_for_status()
    LOCAL_FILE.parent.mkdir(exist_ok=True)
    LOCAL_FILE.write_bytes(file.content)


def read(zipped: bytes) -> str:
    with zipfile.ZipFile(io.BytesIO(zipped)) as archive:
        name = next(name for name in archive.namelist() if name.endswith(".json"))
        return archive.read(name).decode()


def words_in(text: str) -> Iterator[dict]:
    """Read one word at a time. All at once would need about a gigabyte of memory."""

    decoder = json.JSONDecoder()
    place = re.search(r'"words"\s*:\s*\[', text).end()
    while start := re.compile(r"[\s,]*(?=\{)").match(text, place):
        word, place = decoder.raw_decode(text, start.end())
        yield word


def date_of(text: str) -> str:
    found = re.search(r'"dictDate"\s*:\s*"([^"]+)"', text)
    return found.group(1) if found else "an unknown date"
