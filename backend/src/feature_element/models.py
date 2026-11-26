from pydantic import BaseModel


# one selectable entry of the taxonomy: the workspace saves element_id;
# type / subtype / element ("" for an unused level) drive the four-box category picker
class FeatureElementOutput(BaseModel):
    element_id: str
    element_name: str
    type: str
    subtype: str
    element: str
