// the start page's choices, as GET /serps expects them
export type SerpQuery = {
  provider: string;
  language: string;
  year: number;
};

// one item of GET /serps
export type SerpSummary = {
  serp_id: string;
  query: string;
};

// GET /serps/count: question SERPs for these choices, and how many are already annotated
export type SerpCount = {
  total: number;
  annotated: number;
};

// handed from the start page to /workspace as router state
export type WorkspaceState = SerpQuery & {
  serpIds: string[];
  createdBy: string;
};

// one selectable entry of the taxonomy; "" for a level it doesn't use
export type FeatureElement = {
  element_id: string;
  element_name: string;
  type: string;
  subtype: string;
  element: string;
};

// a block accepted on the current SERP, not saved yet
export type AcceptedBlock = {
  index: number;
  type: string;
  label: string;
  node: number; // the element's aqlqa-node number in the snapshot
};

// one feature as POST /annotations expects it
export type FeatureInput = {
  feature_element: string;
  node: number;
};
