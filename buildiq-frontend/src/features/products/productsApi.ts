import { api } from "../../api/apiClient";
import type { Product } from "./productsTypes";

export async function fetchProducts() {
    return api.get<Product[]>("/products");
}

export async function createProduct(data: Product) {
    return api.post<Product>("/products", data);
}