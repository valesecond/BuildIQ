import { api } from "../../api/apiClient";
import type { Product } from "./productsTypes";

export async function fetchProducts() {
  return api.get<Product[]>("/products");
}

export async function createProduct(data: Product) {
  return api.post<Product>("/products", data);
}

export async function updateProduct(id: number, data: Product) {
  return api.put<Product>(`/products/${id}`, data);
}

export async function deleteProduct(id: number) {
  return api.delete<void>(`/products/${id}`);
}
