export type Role = "SUPER_ADMIN" | "EDITOR" | "PELANGGAN";

export interface AuthUser {
  id: number;
  namaLengkap: string;
  username: string;
  email: string;
  role: Role;
  status: "AKTIF" | "INAKTIF";
}

export interface AuthResult {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
  user?: AuthUser;
}

