import { api } from "../../api/apiClient";
import type { RawMaterial } from "./rawMaterialsTypes";

export async function fetchRawMaterials() {
  return api.get<RawMaterial[]>("/raw-materials");
}

export async function createRawMaterial(data: RawMaterial) {
  return api.post<RawMaterial>("/raw-materials", data);
}
