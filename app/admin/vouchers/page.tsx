"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createVoucher, getVouchers, updateVoucher, type DiscountType, type Voucher, type VoucherInput } from "@/lib/api/vouchers";
import type { Pagination } from "@/lib/api/finance";

const fieldClass = "mt-1 w-full rounded-lg border border-[#D7C5A8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8A6238]";
const labelClass = "block text-sm font-medium text-[#4A3524]";
const currency = (amount: number) => `Rp ${amount.toLocaleString("id-ID")}`;

function toLocalInput(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function defaultLocalDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  date.setHours(0, 0, 0, 0);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function emptyForm() {
  return {
    code: "",
    name: "",
    discountType: "FIXED" as DiscountType,
    discountValue: "",
    minimumSubtotal: "0",
    maximumDiscount: "",
    totalQuota: "1",
    startsAt: defaultLocalDate(),
    endsAt: defaultLocalDate(30),
  };
}

type VoucherForm = ReturnType<typeof emptyForm>;

export default function VouchersPage() {
  const [items, setItems] = useState<Voucher[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<VoucherForm>(emptyForm);
  const [editing, setEditing] = useState<Voucher | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const result = await getVouchers(page, 10);
    if (!result.ok || !result.data) {
      setItems([]);
      setPagination(null);
      setError(result.message);
    } else {
      setItems(result.data.items);
      setPagination(result.data.pagination);
    }
    setLoading(false);
  }, [page]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  function startEdit(voucher: Voucher) {
    setEditing(voucher);
    setForm({
      code: voucher.code,
      name: voucher.name,
      discountType: voucher.discountType,
      discountValue: String(voucher.discountValue),
      minimumSubtotal: String(voucher.minimumSubtotal),
      maximumDiscount: voucher.maximumDiscount == null ? "" : String(voucher.maximumDiscount),
      totalQuota: String(voucher.totalQuota),
      startsAt: toLocalInput(voucher.startsAt),
      endsAt: toLocalInput(voucher.endsAt),
    });
    setError("");
    setNotice("");
  }

  function cancelEdit() {
    setEditing(null);
    setForm(emptyForm());
    setError("");
  }

  function getInput(): VoucherInput {
    return {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minimumSubtotal: Number(form.minimumSubtotal),
      maximumDiscount: form.maximumDiscount === "" ? null : Number(form.maximumDiscount),
      totalQuota: Number(form.totalQuota),
      startsAt: new Date(form.startsAt).toISOString(),
      endsAt: new Date(form.endsAt).toISOString(),
    };
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const input = getInput();
    const result = editing
      ? await updateVoucher(editing.id, { ...input, isActive: editing.isActive })
      : await createVoucher(input);
    setSaving(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setNotice(editing ? "Voucher berhasil diperbarui." : "Voucher berhasil dibuat.");
    setEditing(null);
    setForm(emptyForm());
    if (page === 1) await load();
    else setPage(1);
  }

  async function toggleActive(voucher: Voucher) {
    setBusyId(voucher.id);
    setError("");
    setNotice("");
    const result = await updateVoucher(voucher.id, {
      code: voucher.code,
      name: voucher.name,
      discountType: voucher.discountType,
      discountValue: voucher.discountValue,
      minimumSubtotal: voucher.minimumSubtotal,
      maximumDiscount: voucher.maximumDiscount,
      totalQuota: voucher.totalQuota,
      startsAt: voucher.startsAt,
      endsAt: voucher.endsAt,
      isActive: !voucher.isActive,
    });
    setBusyId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setNotice(`Voucher ${voucher.code} ${result.data?.isActive ? "diaktifkan" : "dinonaktifkan"}.`);
    await load();
  }

  return (
    <main className="min-h-screen bg-[#FCFBF7] px-5 py-8 text-[#3A1F12] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6">
          <Link href="/admin/dashboard" className="text-sm text-[#806448] hover:underline">← Dashboard</Link>
          <h1 className="mt-2 text-3xl font-semibold">Manajemen Voucher</h1>
          <p className="mt-1 text-sm text-[#6E543C]">Buat, ubah, dan atur status voucher pelanggan.</p>
        </header>

        {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
        {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><span>{error}</span><button type="button" onClick={() => void load()} className="font-semibold underline">Coba lagi</button></div>}

        <section className="mb-6 rounded-2xl border border-[#E9DFCD] bg-white p-5 sm:p-6">
          <h2 className="font-serif text-xl font-bold">{editing ? `Edit voucher ${editing.code}` : "Tambah voucher"}</h2>
          <form onSubmit={(event) => void submit(event)} className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <label className={labelClass}>Kode voucher<input className={fieldClass} required maxLength={40} value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /></label>
            <label className={labelClass}>Nama voucher<input className={fieldClass} required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label className={labelClass}>Jenis diskon<select className={fieldClass} value={form.discountType} onChange={(event) => setForm({ ...form, discountType: event.target.value as DiscountType })}><option value="FIXED">Potongan nominal</option><option value="PERCENT">Persentase</option></select></label>
            <label className={labelClass}>Nilai diskon{form.discountType === "PERCENT" ? " (%)" : " (Rp)"}<input className={fieldClass} type="number" min="1" max={form.discountType === "PERCENT" ? "100" : undefined} step="1" required value={form.discountValue} onChange={(event) => setForm({ ...form, discountValue: event.target.value })} /></label>
            <label className={labelClass}>Minimum subtotal (Rp)<input className={fieldClass} type="number" min="0" step="1" required value={form.minimumSubtotal} onChange={(event) => setForm({ ...form, minimumSubtotal: event.target.value })} /></label>
            <label className={labelClass}>Maksimum diskon (Rp)<input className={fieldClass} type="number" min="0" step="1" value={form.maximumDiscount} onChange={(event) => setForm({ ...form, maximumDiscount: event.target.value })} placeholder="Tidak dibatasi" /></label>
            <label className={labelClass}>Kuota total<input className={fieldClass} type="number" min={editing?.usedQuota ?? 1} step="1" required value={form.totalQuota} onChange={(event) => setForm({ ...form, totalQuota: event.target.value })} /></label>
            <label className={labelClass}>Mulai berlaku<input className={fieldClass} type="datetime-local" required value={form.startsAt} onChange={(event) => setForm({ ...form, startsAt: event.target.value })} /></label>
            <label className={labelClass}>Berakhir<input className={fieldClass} type="datetime-local" required value={form.endsAt} onChange={(event) => setForm({ ...form, endsAt: event.target.value })} /></label>
            <div className="flex items-end gap-2 xl:col-span-3">
              <button type="submit" disabled={saving} className="rounded-lg bg-[#4A2F1C] px-4 py-2.5 text-sm font-semibold text-[#F2C86B] disabled:opacity-50">{saving ? "Menyimpan…" : editing ? "Simpan perubahan" : "Buat voucher"}</button>
              {editing && <button type="button" onClick={cancelEdit} className="rounded-lg border border-[#D7C5A8] px-4 py-2.5 text-sm font-semibold">Batal</button>}
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-[#E9DFCD] bg-white p-5">
          <h2 className="font-serif text-xl font-bold">Daftar voucher</h2>
          {loading ? <p role="status" className="mt-4 text-sm text-[#806448]">Memuat voucher…</p> : items.length ? (
            <div className="mt-4 space-y-3">
              {items.map((voucher) => <article key={voucher.id} className="rounded-xl border border-[#EEE7DA] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{voucher.code}</h3><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${voucher.isActive ? "bg-green-50 text-green-800" : "bg-[#F6EFE3] text-[#6E543C]"}`}>{voucher.isActive ? "Aktif" : "Nonaktif"}</span></div>
                    <p className="mt-1 text-sm">{voucher.name}</p>
                    <p className="mt-2 text-xs leading-5 text-[#806448]">
                      Diskon: {voucher.discountType === "PERCENT" ? `${voucher.discountValue}%` : currency(voucher.discountValue)}
                      {voucher.maximumDiscount != null ? ` · Maks. ${currency(voucher.maximumDiscount)}` : ""}
                      {" · "}Min. belanja {currency(voucher.minimumSubtotal)}
                      {" · "}Kuota {voucher.usedQuota}/{voucher.totalQuota}
                    </p>
                    <p className="text-xs text-[#806448]">{new Date(voucher.startsAt).toLocaleString("id-ID")} – {new Date(voucher.endsAt).toLocaleString("id-ID")}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => startEdit(voucher)} className="rounded-lg border border-[#D7C5A8] px-3 py-2 text-sm font-semibold">Edit</button>
                    <button type="button" disabled={busyId === voucher.id} onClick={() => void toggleActive(voucher)} className="rounded-lg border border-[#D7C5A8] px-3 py-2 text-sm font-semibold disabled:opacity-50">{busyId === voucher.id ? "Menyimpan…" : voucher.isActive ? "Nonaktifkan" : "Aktifkan"}</button>
                  </div>
                </div>
              </article>)}
              {pagination && <div className="mt-4 flex items-center justify-between gap-2 text-sm text-[#6E543C]"><span>{pagination.total} voucher · halaman {pagination.page} dari {Math.max(1, pagination.totalPages)}</span><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-[#D7C5A8] px-3 py-2 disabled:opacity-50">Sebelumnya</button><button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-[#D7C5A8] px-3 py-2 disabled:opacity-50">Berikutnya</button></div></div>}
            </div>
          ) : error ? <p className="mt-4 text-sm text-[#806448]">Voucher tidak dapat dimuat.</p> : <p className="mt-4 text-sm text-[#806448]">Belum ada voucher.</p>}
        </section>
      </div>
    </main>
  );
}
