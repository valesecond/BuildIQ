import { configureStore } from "@reduxjs/toolkit";

import productsReducer from "../features/products/productsSlice";
import rawMaterialsReducer from "../features/rawMaterials/rawMaterialsSlice";
import suggestionsReducer from "../features/suggestions/suggestionsSlice";

export const store = configureStore({
  reducer: {
    products: productsReducer,
    rawMaterials: rawMaterialsReducer,
    suggestions: suggestionsReducer,
  },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
