import json
from uuid import UUID

import pytest
from fastapi.testclient import TestClient

from config import config
from main import app
from src.annotation.service import PROVIDER_NAMES
from src.database.core import SessionLocal
from src.entities.annotation import Annotation
from src.entities.feature import Feature
from src.entities.parser import Parser
from src.parser.service import summary_parsers
from src.serp.service import save_serp_html
from utils.html_utils import number_elements

# the same SERPs as test_parser_routes.py: A and B share a provider but not a year, C has another provider
RECORDS = [json.loads(line) for line in config.question_serps_path.open(encoding="utf-8")]
A = next(r for r in RECORDS[3:] if r["provider"] == RECORDS[3]["provider"])
B = next(r for r in RECORDS[3:] if r["provider"] == A["provider"] and r["year"] != A["year"])
C = next(r for r in RECORDS[3:] if r["provider"] != A["provider"])
SERP_A, SERP_B, SERP_C = (UUID(r["serp"]) for r in (A, B, C))

# nodes: html 1, body 2, div.kp 3, p 4, div.kp 5, div.ad 6; every SERP gets one kp block and one ads block
PAGE = ('<html><body><div class="kp">a</div><p>x</p>'
        '<div class="kp">b</div><div class="ad">c</div></body></html>')
FEATURES = [{"feature_element": "kp", "node": 3}, {"feature_element": "ads", "node": 6}]


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture(autouse=True)
def annotated(client):
    for serp in (SERP_A, SERP_B, SERP_C):
        save_serp_html(serp, number_elements(PAGE))
        response = client.post("/annotations", json={"serp_id": str(serp), "created_by": "test", "features": FEATURES})
        assert response.status_code == 201
    yield
    with SessionLocal() as s:
        for serp in (SERP_A, SERP_B, SERP_C):
            s.query(Feature).filter_by(serp_id=serp).update({"parser_id": None})
            s.query(Feature).filter_by(serp_id=serp).delete()
            s.query(Annotation).filter_by(serp_id=serp).delete()
        s.query(Parser).delete()
        s.commit()


def save_parser(client, serp, feature_element, xpath):
    response = client.post("/parsers", json={"serp_id": str(serp), "feature_element": feature_element, "xpath": xpath})
    assert response.status_code == 201


def summary_of(provider_id):
    # the test database can hold other files' rows: keep only this provider's
    return [r for r in summary_parsers() if r.provider_id == provider_id]


def counts(rows):
    return [(r.feature_element, r.features, r.parsers) for r in rows]


def test_counts_features_of_every_year_per_provider_and_type():
    a_rows = summary_of(A["provider"])
    # A and B are the same provider in two years: 2 blocks of each type. Sorted by type: ads before kp
    assert counts(a_rows) == [("ads", 2, 0), ("kp", 2, 0)]
    # C is on its own: 1 block of each type
    assert counts(summary_of(C["provider"])) == [("ads", 1, 0), ("kp", 1, 0)]
    assert a_rows[0].provider_name == PROVIDER_NAMES.get(A["provider"], A["provider"])


def test_counts_parsers_per_provider_and_type(client):
    save_parser(client, SERP_A, "kp", "//div[@class='kp'][1]")
    assert counts(summary_of(A["provider"])) == [("ads", 2, 0), ("kp", 2, 1)]
    # the parser belongs to A's provider only
    assert counts(summary_of(C["provider"])) == [("ads", 1, 0), ("kp", 1, 0)]


def test_keeps_a_parser_whose_features_are_gone(client):
    save_parser(client, SERP_C, "ads", "//div[@class='ad']")
    # C's annotation saved again without its ads block: the parser is left with nothing
    response = client.put(f"/annotations/{SERP_C}", json={"features": [{"feature_element": "kp", "node": 3}]})
    assert response.status_code == 200
    assert counts(summary_of(C["provider"])) == [("ads", 0, 1), ("kp", 1, 0)]
