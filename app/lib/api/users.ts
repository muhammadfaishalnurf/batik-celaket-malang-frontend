import { apiRequest, getStoredToken, type ApiResult } from "./client";
import type { Role } from "@/types/auth";

export type UserStatus = "AKTIF" | "INAKTIF";

export interface AdminUser {
  id: number;
  namaLengkap: string;
  username: string;
  email: string;
  role: Role;
  status: UserStatus;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface UserQuery {
  page?: number;
  limit?: number;
  q?: string;
  role?: Role | "";
  status?: UserStatus | "";
}

export interface UserInput {
  namaLengkap: string;
  username: string;
  email: string;
  role: Role;
  status: UserStatus;
  password?: string;
}

export interface CreateEditorInput {
  namaLengkap: string;
  username: string;
  email: string;
  password: string;
}

export interface UserPage {
  items: AdminUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface UserResponse {
  user: AdminUser;
}

function queryString(query: UserQuery): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const value = search.toString();
  return value ? `?${value}` : "";
}

export function getUsers(query: UserQuery = {}): Promise<ApiResult<UserPage>> {
  return apiRequest(`/api/admin/users${queryString(query)}`, { token: getStoredToken() });
}

export function createEditorUser(input: CreateEditorInput): Promise<ApiResult<UserResponse>> {
  return apiRequest("/api/admin/users", {
    method: "POST",
    body: input,
    token: getStoredToken(),
  });
}

export function updateUser(id: number, input: UserInput): Promise<ApiResult<UserResponse>> {
  return apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: input,
    token: getStoredToken(),
  });
}

export function deleteUser(id: number): Promise<ApiResult<null>> {
  return apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token: getStoredToken(),
  });
}
