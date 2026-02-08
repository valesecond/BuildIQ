import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { createProduct, fetchProducts } from "./productsApi";
import type { Product, ProductsState } from "./productsTypes";

export const loadProducts = createAsyncThunk("products/load", async () => {
    const res = await fetchProducts();
    return res.data;
});

export const addProduct = createAsyncThunk("products/add", async (payload: Product) => {
    const res = await createProduct(payload);
    return res.data;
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
                // Se sua API retornar o produto criado, adiciona na lista
                if (action.payload) state.items.push(action.payload);
            });
    },
});

export default productsSlice.reducer;