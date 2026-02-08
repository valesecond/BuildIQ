export type SuggestionItem = {
  productId?: number;
  productName: string;
  suggestedQuantity: number;
};

export type SuggestionsResponse = {
  items: SuggestionItem[];
};

export type SuggestionsState = {
  items: SuggestionItem[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};
