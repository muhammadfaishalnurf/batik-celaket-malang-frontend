import { apiRequest, getStoredToken, type ApiResult } from "./client";

interface StoreLogoResponse {
  logoUrl: string | null;
}

export function getStoreLogo(): Promise<ApiResult<StoreLogoResponse>> {
  return apiRequest("/api/store/logo");
}

export function uploadStoreLogo(file: File): Promise<ApiResult<StoreLogoResponse>> {
  const body = new FormData();
  body.append("image", file);
  return apiRequest("/api/store/logo", {
    method: "PUT",
    body,
    token: getStoredToken(),
  });
}
