export type SuggestionItem = {
  productId?: number;
  productName: string;
  suggestedQuantity: number;
  unitPrice: number;
  totalValue: number;
};

export type SuggestionsResponse = {
  items: SuggestionItem[];
  totalValue: number;
};

export type SuggestionsState = {
  items: SuggestionItem[];
  totalValue: number;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};
