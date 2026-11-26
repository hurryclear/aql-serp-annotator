from utils.resource_json_loader import read_jsonl, TAXONOMY_PATH

from src.feature_element.models import FeatureElementOutput


def list_feature_elements() -> list[FeatureElementOutput]:

    feature_elements = read_jsonl(TAXONOMY_PATH)

    feature_element_output_list = []

    for element in feature_elements:
        feature_element_output = FeatureElementOutput(
            element_id=element["id"],
            element_name=f"{element["type"]}:{element["subtype"]}:{element["element"]}",
            type=element["type"],
            subtype=element["subtype"],
            element=element["element"],
        )
        feature_element_output_list.append(feature_element_output)

    return feature_element_output_list
