import { api } from "../../api/apiClient";
import type { RawMaterial } from "./rawMaterialsTypes";

export async function fetchRawMaterials() {
  return api.get<RawMaterial[]>("/raw-materials");
}

export async function createRawMaterial(data: RawMaterial) {
  return api.post<RawMaterial>("/raw-materials", data);
}

export async function updateRawMaterial(id: number, data: RawMaterial) {
  return api.put<RawMaterial>(`/raw-materials/${id}`, data);
}

export async function deleteRawMaterial(id: number) {
  return api.delete<void>(`/raw-materials/${id}`);
}
