import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { fetchSuggestions } from "./suggestionsApi";
import type { SuggestionsState } from "./suggestionsTypes";

export const loadSuggestions = createAsyncThunk("suggestions/load", async () => {
  const res = await fetchSuggestions();
  return res.data;
});

const initialState: SuggestionsState = {
  items: [],
  status: "idle",
  error: null,
};

const suggestionsSlice = createSlice({
  name: "suggestions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadSuggestions.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadSuggestions.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload?.items ?? [];
      })
      .addCase(loadSuggestions.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to load suggestions";
      });
  },
});

export default suggestionsSlice.reducer;
