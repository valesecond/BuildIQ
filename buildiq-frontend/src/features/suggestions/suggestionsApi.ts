import { api } from "../../api/apiClient";
import type { SuggestionsResponse } from "./suggestionsTypes";

export async function fetchSuggestions() {
  return api.get<SuggestionsResponse>("/production/suggestions");
}
