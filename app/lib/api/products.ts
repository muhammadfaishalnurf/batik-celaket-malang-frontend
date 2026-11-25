import { apiRequest, getStoredToken, type ApiResult } from "./client";
import type { Category, Product, ProductInput, ProductPage } from "@/types/product";

interface ItemsResponse<T> {
  items: T[];
}

interface ProductResponse {
  product: Product;
}

export interface ProductQuery {
  page?: number;
  limit?: number;
  tag?: string;
  category?: string;
  q?: string;
  status?: string;
}

function queryString(query: ProductQuery): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const value = search.toString();
  return value ? `?${value}` : "";
}

export function getCategories(): Promise<ApiResult<ItemsResponse<Category>>> {
  return apiRequest("/api/categories");
}

export function getProducts(query: ProductQuery = {}): Promise<ApiResult<ProductPage>> {
  return apiRequest(`/api/admin/products${queryString(query)}`, { token: getStoredToken() });
}

export function getProduct(id: string): Promise<ApiResult<ProductResponse>> {
  return apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, { token: getStoredToken() });
}

export function createProduct(input: ProductInput): Promise<ApiResult<ProductResponse>> {
  return apiRequest("/api/admin/products", { method: "POST", body: input, token: getStoredToken() });
}

export function updateProduct(id: string, input: ProductInput): Promise<ApiResult<ProductResponse>> {
  return apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: input,
    token: getStoredToken(),
  });
}

export function deactivateProduct(id: string): Promise<ApiResult<null>> {
  return apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token: getStoredToken(),
  });
}

export function deleteProductPermanently(id: string): Promise<ApiResult<{ cleanupFailures: number }>> {
  return apiRequest(`/api/admin/products/${encodeURIComponent(id)}/permanent`, {
    method: "DELETE",
    token: getStoredToken(),
  });
}

export function uploadProductImage(id: string, file: File): Promise<ApiResult<{ image: Product["images"][number] }>> {
  const body = new FormData();
  body.append("image", file);
  return apiRequest(`/api/admin/products/${encodeURIComponent(id)}/images`, {
    method: "POST",
    body,
    token: getStoredToken(),
  });
}

export function deleteProductImage(id: string, imageId: number): Promise<ApiResult<null>> {
  return apiRequest(`/api/admin/products/${encodeURIComponent(id)}/images/${imageId}`, {
    method: "DELETE",
    token: getStoredToken(),
  });
}
