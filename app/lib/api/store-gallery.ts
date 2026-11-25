import { apiRequest, getStoredToken, type ApiResult } from "./client";

export interface StoreGalleryImage {
  id: number;
  imageUrl: string;
  caption: string;
  createdAt: string;
}

interface GalleryResponse {
  items: StoreGalleryImage[];
}

export function getStoreGallery(): Promise<ApiResult<GalleryResponse>> {
  return apiRequest("/api/store/gallery");
}

export function uploadStoreGalleryImage(
  file: File,
  caption: string,
): Promise<ApiResult<{ image: StoreGalleryImage }>> {
  const body = new FormData();
  body.append("image", file);
  body.append("caption", caption);
  return apiRequest("/api/store/gallery", {
    method: "POST",
    body,
    token: getStoredToken(),
  });
}

export function deleteStoreGalleryImage(id: number): Promise<ApiResult<null>> {
  return apiRequest(`/api/store/gallery/${id}`, {
    method: "DELETE",
    token: getStoredToken(),
  });
}
