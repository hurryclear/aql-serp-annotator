from pydantic import BaseModel


class FeatureElementOutput(BaseModel):
    element_id: str
    element_name: str
