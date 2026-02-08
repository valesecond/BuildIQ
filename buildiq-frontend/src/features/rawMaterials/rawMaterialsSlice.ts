import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  createRawMaterial,
  deleteRawMaterial,
  fetchRawMaterials,
  updateRawMaterial,
} from "./rawMaterialsApi";
import type { RawMaterial, RawMaterialsState } from "./rawMaterialsTypes";

export const loadRawMaterials = createAsyncThunk("rawMaterials/load", async () => {
  const res = await fetchRawMaterials();
  return res.data;
});

export const addRawMaterial = createAsyncThunk("rawMaterials/add", async (payload: RawMaterial) => {
  const res = await createRawMaterial(payload);
  return res.data;
});

export const editRawMaterial = createAsyncThunk(
  "rawMaterials/edit",
  async ({ id, changes }: { id: number; changes: RawMaterial }) => {
    const res = await updateRawMaterial(id, changes);
    return res.data;
  },
);

export const removeRawMaterial = createAsyncThunk("rawMaterials/remove", async (id: number) => {
  await deleteRawMaterial(id);
  return id;
});

const initialState: RawMaterialsState = {
  items: [],
  status: "idle",
  error: null,
};

const rawMaterialsSlice = createSlice({
  name: "rawMaterials",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadRawMaterials.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadRawMaterials.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(loadRawMaterials.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to load raw materials";
      })
      .addCase(addRawMaterial.fulfilled, (state, action) => {
        if (action.payload) state.items.push(action.payload);
      })
      .addCase(editRawMaterial.fulfilled, (state, action) => {
        const idx = state.items.findIndex((item) => item.id === action.payload?.id);
        if (idx >= 0 && action.payload) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(removeRawMaterial.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      });
  },
});

export default rawMaterialsSlice.reducer;
