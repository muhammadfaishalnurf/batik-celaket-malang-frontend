export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export function resolveApiAssetUrl(path: string): string {
  return new URL(path, API_URL).toString();
}

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  message: string;
  errors?: Record<string, string>;
  data?: T;
}

interface Options {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
}

export async function apiRequest<T = unknown>(
  path: string,
  { method = "GET", body, token }: Options = {}
): Promise<ApiResult<T>> {
  try {
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined && !isFormData ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
    const json: {
      success?: boolean;
      message?: string;
      errors?: Record<string, string>;
      data?: T;
    } = await res.json().catch(() => ({}));
    return {
      ok: res.ok && json.success !== false,
      status: res.status,
      message: json.message ?? (res.ok ? "Berhasil." : "Terjadi kesalahan."),
      errors: json.errors,
      data: json.data,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      message: "Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.",
    };
  }
}

export function getStoredToken(): string | null {
  return typeof window === "undefined" ? null : localStorage.getItem("bc_token");
}
