"""Update the dictionary with the newest words of JMdict, about 200,000.

    docker compose exec backend python -m app.commands.import_dictionary

Omiyo fills an empty dictionary by itself, so this is only for updates. It downloads the file from
https://github.com/scriptin/jmdict-simplified. Saved words of users are not touched.
"""

from ..database import SessionLocal
from ..services.dictionary_file import LOCAL_FILE, date_of, download, read, words_in
from ..services.dictionary_service import replace_dictionary


def main() -> None:
    print("Downloading the newest words")
    download()
    text = read(LOCAL_FILE.read_bytes())
    print("Saving them. This takes about a minute")
    with SessionLocal() as db:
        total = replace_dictionary(db, words_in(text))
    print(f"The dictionary is ready: {total:,} words. JMdict of {date_of(text)}.")


if __name__ == "__main__":
    main()
