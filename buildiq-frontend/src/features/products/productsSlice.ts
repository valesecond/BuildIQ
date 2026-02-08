import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { createProduct, deleteProduct, fetchProducts, updateProduct } from "./productsApi";
import type { Product, ProductsState } from "./productsTypes";

export const loadProducts = createAsyncThunk("products/load", async () => {
    const res = await fetchProducts();
    return res.data;
});

export const addProduct = createAsyncThunk("products/add", async (payload: Product) => {
  const res = await createProduct(payload);
  return res.data;
});

export const editProduct = createAsyncThunk(
  "products/edit",
  async ({ id, changes }: { id: number; changes: Product }) => {
    const res = await updateProduct(id, changes);
    return res.data;
  },
);

export const removeProduct = createAsyncThunk("products/remove", async (id: number) => {
  await deleteProduct(id);
  return id;
});

const initialState: ProductsState = {
  items: [],
  status: "idle",
  error: null,
};

const productsSlice = createSlice({
    name: "products",
    initialState,
    reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to load products";
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        if (action.payload) state.items.push(action.payload);
      })
      .addCase(editProduct.fulfilled, (state, action) => {
        const idx = state.items.findIndex((item) => item.id === action.payload?.id);
        if (idx >= 0 && action.payload) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(removeProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      });
  },
});

export default productsSlice.reducer;
