from fastapi import APIRouter

from src.feature_element.models import FeatureElementOutput
from src.feature_element.service import list_feature_elements

router = APIRouter(prefix="/feature-elements", tags=["feature elements"])


@router.get("")
def list_all() -> list[FeatureElementOutput]:
    return list_feature_elements()
