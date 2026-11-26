import type { FeatureElement } from "../types/workspace";
import { apiClient } from "./client";

export async function getFeatureElements(): Promise<FeatureElement[]> {
  const response = await apiClient.get<FeatureElement[]>("/feature-elements");
  return response.data;
}
