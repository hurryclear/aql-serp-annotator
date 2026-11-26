"""Fill in the "id" of every row in resources/serp_features_taxonomy.jsonl.

Write or edit rows with "id": "" (or any value), then run from backend/:
    uv run python -m scripts.fill_feature_element_ids

id = uuid5(NAMESPACE_FEATURE_ELEMENT, "type:subtype:element"), so running it again gives the same ids.
"""
import json
from uuid import uuid5
from pathlib import Path

from namespaces import NAMESPACE_FEATURE_ELEMENT


TAXONOMY_PATH = (
    Path(__file__).resolve().parent.parent
    / "resources"
    / "serp_features_taxonomy.jsonl"
)

def main() -> None:
    rows = [json.loads(line) for line in TAXONOMY_PATH.read_text(encoding="utf-8").splitlines() if line.strip()]
    for row in rows:
        row["id"] = str(uuid5(NAMESPACE_FEATURE_ELEMENT, f"{row['type']}:{row['subtype']}:{row['element']}"))
    TAXONOMY_PATH.write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")
    print(f"filled {len(rows)} ids in {TAXONOMY_PATH}")


if __name__ == "__main__":
    main()
