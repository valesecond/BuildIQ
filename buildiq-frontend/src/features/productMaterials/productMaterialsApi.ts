import { api } from "../../api/apiClient";
import type {
  ProductMaterialResponse,
  ProductMaterialUpsertRequest,
} from "./productMaterialsTypes";

export async function fetchProductMaterials(productId: number) {
  return api.get<ProductMaterialResponse[]>(`/products/${productId}/materials`);
}

export async function upsertProductMaterials(
  productId: number,
  items: ProductMaterialUpsertRequest[],
) {
  return api.put<ProductMaterialResponse[]>(`/products/${productId}/materials`, items);
}
