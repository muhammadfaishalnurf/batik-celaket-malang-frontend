"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { createEditorUser, deleteUser, getUsers, updateUser } from "@/lib/api/users";
import type { AdminUser, UserInput, UserPage, UserStatus } from "@/lib/api/users";
import type { Role } from "@/types/auth";

const inputClass = "w-full rounded-lg border border-[#D7C5A8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8A6238]";
const labelClass = "mb-1 block text-sm font-medium text-[#4A3524]";
const roles: Role[] = ["SUPER_ADMIN", "EDITOR", "PELANGGAN"];

interface FormState {
  namaLengkap: string;
  username: string;
  email: string;
  role: Role;
  status: UserStatus;
  password: string;
}

function buildEditForm(user: AdminUser): FormState {
  return {
    namaLengkap: user.namaLengkap,
    username: user.username,
    email: user.email,
    role: user.role,
    status: user.status,
    password: "",
  };
}

function roleLabel(role: Role): string {
  if (role === "SUPER_ADMIN") return "Super Admin";
  if (role === "EDITOR") return "Admin (Editor)";
  return "Pelanggan";
}

function formatDate(value: string | null): string {
  if (!value) return "Belum pernah";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("id-ID");
}

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const [items, setItems] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<UserPage["pagination"] | null>(null);
  const [filter, setFilter] = useState({ q: "", role: "" as Role | "", status: "" as UserStatus | "" });
  const [draft, setDraft] = useState(filter);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [createSaving, setCreateSaving] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createFieldErrors, setCreateFieldErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [createForm, setCreateForm] = useState({
    namaLengkap: "",
    username: "",
    email: "",
    password: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const result = await getUsers({ ...filter, page, limit: 10 });
    if (!result.ok || !result.data) {
      setError(result.message);
      setItems([]);
      setPagination(null);
    } else {
      setItems(result.data.items);
      setPagination(result.data.pagination);
    }
    setLoading(false);
  }, [filter, page]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setFilter(draft);
  }

  function startEditing(target: AdminUser) {
    setEditing(target);
    setForm(buildEditForm(target));
    setFieldErrors({});
    setError("");
  }

  function closeEditor() {
    if (saving) return;
    setEditing(null);
    setForm(null);
    setFieldErrors({});
  }

  function openCreateForm() {
    setCreateForm({ namaLengkap: "", username: "", email: "", password: "" });
    setCreateError("");
    setCreateFieldErrors({});
    setCreating(true);
  }

  async function createAdmin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateSaving(true);
    setCreateError("");
    setCreateFieldErrors({});
    const result = await createEditorUser({
      namaLengkap: createForm.namaLengkap.trim(),
      username: createForm.username.trim(),
      email: createForm.email.trim(),
      password: createForm.password,
    });
    setCreateSaving(false);
    if (!result.ok || !result.data) {
      setCreateError(result.message);
      setCreateFieldErrors(result.errors ?? {});
      return;
    }
    setCreating(false);
    setNotice(`Akun Admin (Editor) untuk ${result.data.user.namaLengkap} berhasil dibuat.`);
    await load();
  }

  async function saveUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !form) return;
    setSaving(true);
    setError("");
    setFieldErrors({});

    const input: UserInput = {
      namaLengkap: form.namaLengkap.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      role: form.role,
      status: form.status,
      ...(form.password ? { password: form.password } : {}),
    };
    const result = await updateUser(editing.id, input);
    if (!result.ok || !result.data) {
      setError(result.message);
      setFieldErrors(result.errors ?? {});
      setSaving(false);
      return;
    }
    setEditing(null);
    setForm(null);
    setSaving(false);
    await load();
  }

  async function removeUser(target: AdminUser) {
    if (target.id === currentUser?.id || deletingId !== null) return;
    if (!window.confirm(`Hapus akun ${target.namaLengkap} secara permanen?`)) return;
    setDeletingId(target.id);
    setError("");
    const result = await deleteUser(target.id);
    if (!result.ok) {
      setError(result.message);
      setDeletingId(null);
      return;
    }
    if (items.length === 1 && page > 1) setPage(page - 1);
    else await load();
    setDeletingId(null);
  }

  function updateForm<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => current ? { ...current, [key]: value } : current);
  }

  return (
    <main className="min-h-screen bg-[#FCFBF7] px-5 py-8 text-[#3A1F12] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/admin/dashboard" className="text-sm text-[#806448] hover:underline">← Dashboard</Link>
            <h1 className="mt-2 text-3xl font-semibold">Pengguna</h1>
            <p className="mt-1 text-sm text-[#6E543C]">Kelola akun, role, dan status pengguna.</p>
          </div>
          <button type="button" onClick={openCreateForm}
            className="rounded-xl bg-[#4A2F1C] px-5 py-3 text-sm font-semibold text-[#F2C86B] hover:bg-[#3A2314]">
            Tambah Admin/Editor
          </button>
        </header>

        {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}

        <form onSubmit={applyFilters} className="mb-5 grid gap-3 rounded-2xl border border-[#E9DFCD] bg-[#F6EFE3] p-4 md:grid-cols-[2fr_1fr_1fr_auto]">
          <input
            className={inputClass}
            aria-label="Cari pengguna"
            placeholder="Cari nama, username, atau email"
            value={draft.q}
            onChange={(event) => setDraft({ ...draft, q: event.target.value })}
          />
          <select className={inputClass} aria-label="Filter role" value={draft.role}
            onChange={(event) => setDraft({ ...draft, role: event.target.value as Role | "" })}>
            <option value="">Semua role</option>
            {roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}
          </select>
          <select className={inputClass} aria-label="Filter status" value={draft.status}
            onChange={(event) => setDraft({ ...draft, status: event.target.value as UserStatus | "" })}>
            <option value="">Semua status</option>
            <option value="AKTIF">Aktif</option>
            <option value="INAKTIF">Nonaktif</option>
          </select>
          <button type="submit" className="rounded-lg bg-[#8A6238] px-5 py-2 text-sm font-semibold text-white">Terapkan</button>
        </form>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
            <button type="button" onClick={() => void load()} className="ml-2 font-semibold underline">Coba lagi</button>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-[#E9DFCD] bg-white p-8 text-center text-sm text-[#6E543C]" role="status">
            Memuat pengguna…
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-[#E9DFCD] bg-white p-10 text-center text-sm text-[#6E543C]">
            Belum ada pengguna yang sesuai.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl border border-[#E9DFCD] bg-white">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#F6EFE3] text-[#6E543C]">
                  <tr>
                    <th className="px-5 py-3">Pengguna</th>
                    <th className="px-5 py-3">Username</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Login terakhir</th>
                    <th className="px-5 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEE7DA]">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-4">
                        <p className="font-semibold">{item.namaLengkap}</p>
                        <p className="mt-1 text-xs text-[#806448]">{item.email}</p>
                      </td>
                      <td className="px-5 py-4">{item.username}</td>
                      <td className="px-5 py-4">{roleLabel(item.role)}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "AKTIF" ? "bg-green-100 text-green-800" : "bg-stone-100 text-stone-700"}`}>
                          {item.status === "AKTIF" ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="px-5 py-4">{formatDate(item.lastLoginAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex gap-3">
                          <button type="button" onClick={() => startEditing(item)} className="font-semibold text-[#8A6238] hover:underline">
                            Edit
                          </button>
                          <button type="button" disabled={item.id === currentUser?.id || deletingId !== null}
                            onClick={() => void removeUser(item)}
                            className="font-semibold text-red-700 hover:underline disabled:cursor-not-allowed disabled:opacity-40">
                            {deletingId === item.id ? "Menghapus…" : "Hapus"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pagination && (
              <div className="mt-4 flex items-center justify-between gap-3 text-sm text-[#6E543C]">
                <span>{pagination.total} pengguna · halaman {pagination.page} dari {Math.max(1, pagination.totalPages)}</span>
                <div className="flex gap-2">
                  <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}
                    className="rounded-lg border border-[#D7C5A8] px-3 py-2 disabled:opacity-50">Sebelumnya</button>
                  <button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)}
                    className="rounded-lg border border-[#D7C5A8] px-3 py-2 disabled:opacity-50">Berikutnya</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {editing && form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4" role="presentation"
          onMouseDown={(event) => { if (event.target === event.currentTarget) closeEditor(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="edit-user-title"
            className="my-8 w-full max-w-2xl rounded-2xl border border-[#E9DFCD] bg-[#FCFBF7] p-6 shadow-xl sm:p-8">
            <h2 id="edit-user-title" className="text-2xl font-semibold">Edit pengguna</h2>
            <p className="mt-1 text-sm text-[#6E543C]">Kosongkan password jika tidak ingin menggantinya.</p>
            {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            <form onSubmit={saveUser} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="user-name">Nama lengkap</label>
                <input id="user-name" required minLength={3} maxLength={100} className={inputClass} value={form.namaLengkap}
                  onChange={(event) => updateForm("namaLengkap", event.target.value)} />
                {fieldErrors.namaLengkap && <p className="mt-1 text-xs text-red-700">{fieldErrors.namaLengkap}</p>}
              </div>
              <div>
                <label className={labelClass} htmlFor="user-username">Username</label>
                <input id="user-username" required minLength={3} maxLength={30} className={inputClass} value={form.username}
                  onChange={(event) => updateForm("username", event.target.value)} />
                {fieldErrors.username && <p className="mt-1 text-xs text-red-700">{fieldErrors.username}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="user-email">Email</label>
                <input id="user-email" type="email" required maxLength={120} className={inputClass} value={form.email}
                  onChange={(event) => updateForm("email", event.target.value)} />
                {fieldErrors.email && <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>}
              </div>
              <div>
                <label className={labelClass} htmlFor="user-role">Role</label>
                <select id="user-role" className={inputClass} value={form.role}
                  disabled={editing.id === currentUser?.id}
                  onChange={(event) => updateForm("role", event.target.value as Role)}>
                  {roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}
                </select>
                {fieldErrors.role && <p className="mt-1 text-xs text-red-700">{fieldErrors.role}</p>}
              </div>
              <div>
                <label className={labelClass} htmlFor="user-status">Status</label>
                <select id="user-status" className={inputClass} value={form.status}
                  disabled={editing.id === currentUser?.id}
                  onChange={(event) => updateForm("status", event.target.value as UserStatus)}>
                  <option value="AKTIF">Aktif</option>
                  <option value="INAKTIF">Nonaktif</option>
                </select>
                {fieldErrors.status && <p className="mt-1 text-xs text-red-700">{fieldErrors.status}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="user-password">Password baru (opsional)</label>
                <input id="user-password" type="password" autoComplete="new-password" minLength={8} maxLength={72}
                  className={inputClass} value={form.password}
                  onChange={(event) => updateForm("password", event.target.value)} />
                {fieldErrors.password && <p className="mt-1 text-xs text-red-700">{fieldErrors.password}</p>}
              </div>
              <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
                <button type="button" disabled={saving} onClick={closeEditor}
                  className="rounded-lg border border-[#D7C5A8] px-4 py-2.5 text-sm font-semibold disabled:opacity-50">Batal</button>
                <button type="submit" disabled={saving}
                  className="rounded-lg bg-[#4A2F1C] px-5 py-2.5 text-sm font-semibold text-[#F2C86B] disabled:opacity-50">
                  {saving ? "Menyimpan…" : "Simpan perubahan"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4" role="presentation"
          onMouseDown={(event) => { if (event.target === event.currentTarget && !createSaving) setCreating(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="create-user-title"
            className="my-8 w-full max-w-2xl rounded-2xl border border-[#E9DFCD] bg-[#FCFBF7] p-6 shadow-xl sm:p-8">
            <h2 id="create-user-title" className="text-2xl font-semibold">Tambah akun Admin/Editor</h2>
            <p className="mt-1 text-sm text-[#6E543C]">Akun admin dibuat oleh Super Admin dan langsung aktif.</p>
            {createError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{createError}</p>}
            <form onSubmit={(event) => void createAdmin(event)} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="create-user-name">Nama lengkap</label>
                <input id="create-user-name" required minLength={3} maxLength={100} className={inputClass}
                  value={createForm.namaLengkap}
                  onChange={(event) => setCreateForm({ ...createForm, namaLengkap: event.target.value })} />
                {createFieldErrors.namaLengkap && <p className="mt-1 text-xs text-red-700">{createFieldErrors.namaLengkap}</p>}
              </div>
              <div>
                <label className={labelClass} htmlFor="create-user-username">Username</label>
                <input id="create-user-username" required minLength={3} maxLength={30}
                  pattern="[A-Za-z0-9._-]{3,30}" className={inputClass}
                  value={createForm.username}
                  onChange={(event) => setCreateForm({ ...createForm, username: event.target.value })} />
                {createFieldErrors.username && <p className="mt-1 text-xs text-red-700">{createFieldErrors.username}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="create-user-email">Email</label>
                <input id="create-user-email" type="email" required maxLength={120} className={inputClass}
                  value={createForm.email}
                  onChange={(event) => setCreateForm({ ...createForm, email: event.target.value })} />
                {createFieldErrors.email && <p className="mt-1 text-xs text-red-700">{createFieldErrors.email}</p>}
              </div>
              <div>
                <label className={labelClass} htmlFor="create-user-password">Password awal</label>
                <input id="create-user-password" type="password" autoComplete="new-password" required
                  minLength={8} maxLength={72} pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,72}"
                  className={inputClass} value={createForm.password}
                  onChange={(event) => setCreateForm({ ...createForm, password: event.target.value })} />
                <p className="mt-1 text-xs text-[#806448]">Minimal 8 karakter, berisi huruf dan angka.</p>
                {createFieldErrors.password && <p className="mt-1 text-xs text-red-700">{createFieldErrors.password}</p>}
              </div>
              <div>
                <label className={labelClass}>Role</label>
                <div className={`${inputClass} bg-[#F6EFE3]`}>Admin (Editor)</div>
              </div>
              <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
                <button type="button" disabled={createSaving} onClick={() => setCreating(false)}
                  className="rounded-lg border border-[#D7C5A8] px-4 py-2.5 text-sm font-semibold disabled:opacity-50">Batal</button>
                <button type="submit" disabled={createSaving}
                  className="rounded-lg bg-[#4A2F1C] px-5 py-2.5 text-sm font-semibold text-[#F2C86B] disabled:opacity-50">
                  {createSaving ? "Membuat akun…" : "Buat akun Admin"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
