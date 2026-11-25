"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createExpense, getExpenses, getFinancialReport, type Expense, type FinancialReport, type Pagination } from "@/lib/api/finance";

const fieldClass = "rounded-lg border border-[#D7C5A8] bg-white px-3 py-2 text-sm outline-none focus:border-[#8A6238]";
const labelClass = "block text-sm font-medium text-[#4A3524]";
const today = new Date();
const localDate = (date: Date) => {
  const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 10);
};
const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
const currency = (amount: number) => `Rp ${amount.toLocaleString("id-ID")}`;

export default function ReportsPage() {
  const [from, setFrom] = useState(localDate(monthStart));
  const [to, setTo] = useState(localDate(today));
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [occurredAt, setOccurredAt] = useState(`${localDate(today)}T12:00`);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const [reportResult, expenseResult] = await Promise.all([
      getFinancialReport(from, to),
      getExpenses({ from, to, page, limit: 10 }),
    ]);
    if (!reportResult.ok || !reportResult.data) {
      setReport(null);
      setError(reportResult.message);
    } else {
      setReport(reportResult.data);
    }
    if (!expenseResult.ok || !expenseResult.data) {
      setExpenses([]);
      setPagination(null);
      setError((current) => current ? `${current} · ${expenseResult.message}` : expenseResult.message);
    } else {
      setExpenses(expenseResult.data.items);
      setPagination(expenseResult.data.pagination);
    }
    setLoading(false);
  }, [from, to, page]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function submitExpense(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    setNotice("");
    const result = await createExpense({
      category: category.trim(),
      description: description.trim(),
      amount: Number(amount),
      occurredAt: new Date(occurredAt).toISOString(),
    });
    setSaving(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setCategory("");
    setDescription("");
    setAmount("");
    setOccurredAt(`${localDate(today)}T12:00`);
    setPage(1);
    setNotice("Pengeluaran berhasil dicatat.");
    if (page === 1) await load();
  }

  return (
    <main className="min-h-screen bg-[#FCFBF7] px-5 py-8 text-[#3A1F12] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6">
          <Link href="/admin/dashboard" className="text-sm text-[#806448] hover:underline">← Dashboard</Link>
          <h1 className="mt-2 text-3xl font-semibold">Laporan Keuangan</h1>
          <p className="mt-1 text-sm text-[#6E543C]">Ringkasan pendapatan, biaya pokok, diskon, dan pengeluaran.</p>
        </header>

        <section className="mb-5 flex flex-wrap items-end gap-3 rounded-2xl border border-[#E9DFCD] bg-white p-4" aria-label="Filter tanggal laporan">
          <label className={labelClass}>Dari<input className={`${fieldClass} mt-1 block`} type="date" value={from} max={to} onChange={(event) => { setPage(1); setFrom(event.target.value); }} /></label>
          <label className={labelClass}>Sampai<input className={`${fieldClass} mt-1 block`} type="date" value={to} min={from} onChange={(event) => { setPage(1); setTo(event.target.value); }} /></label>
          <button type="button" onClick={() => void load()} disabled={loading} className="rounded-lg bg-[#4A2F1C] px-4 py-2 text-sm font-semibold text-[#F2C86B] disabled:opacity-50">Perbarui</button>
        </section>

        {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
        {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><span>{error}</span><button type="button" onClick={() => void load()} className="font-semibold underline">Coba lagi</button></div>}

        {loading ? <div role="status" className="rounded-2xl border border-[#E9DFCD] bg-white p-8 text-center text-sm text-[#6E543C]">Memuat laporan…</div> : report ? (
          <>
            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan keuangan">
              {[
                { label: "Pendapatan produk", value: currency(report.productRevenue) },
                { label: "Pendapatan pengiriman", value: currency(report.shippingIncome) },
                { label: "Diskon", value: currency(report.discounts) },
                { label: "Harga pokok barang", value: currency(report.costOfGoods) },
                { label: "Pengeluaran manual", value: currency(report.expenses) },
                {
                  label: "Laba bersih",
                  value: report.profit === null ? "Belum dapat dihitung" : currency(report.profit),
                  detail: report.profit === null ? "Harga pokok historis belum lengkap." : undefined,
                },
              ].map(({ label, value, detail }) => (
                <article key={label} className="rounded-xl border border-[#E9DFCD] bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#806448]">{label}</p>
                  <p className="mt-2 text-xl font-bold">{value}</p>
                  {detail && <p className="mt-1 text-xs text-[#806448]">{detail}</p>}
                </article>
              ))}
              <article className="rounded-xl border border-[#E9DFCD] bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#806448]">Pesanan lunas</p>
                <p className="mt-2 text-xl font-bold">{report.paidOrders}</p>
              </article>
              <article className="rounded-xl border border-[#E9DFCD] bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#806448]">Biaya pokok belum lengkap</p>
                <p className="mt-2 text-xl font-bold">{report.incompleteCostItems} item</p>
              </article>
            </section>
            {report.incompleteCostItems > 0 && <p role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Sebagian item belum memiliki harga pokok varian, sehingga perhitungan laba dapat belum lengkap. Lengkapi harga pokok pada halaman edit produk.</p>}

            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border border-[#E9DFCD] bg-white p-5">
                <h2 className="font-serif text-xl font-bold">Pengeluaran per kategori</h2>
                {report.expensesByCategory.length ? <ul className="mt-4 divide-y divide-[#EEE7DA]">
                  {report.expensesByCategory.map((item) => <li key={item.category} className="flex justify-between gap-4 py-3 text-sm"><span>{item.category}</span><strong>{currency(item.amount)}</strong></li>)}
                </ul> : <p className="mt-4 text-sm text-[#806448]">Belum ada pengeluaran pada periode ini.</p>}
              </section>
              <section className="rounded-2xl border border-[#E9DFCD] bg-white p-5">
                <h2 className="font-serif text-xl font-bold">Penjualan harian</h2>
                {report.daily.length ? <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-[#806448]"><tr><th className="pb-2 pr-3">Tanggal</th><th className="pb-2 pr-3">Pesanan</th><th className="pb-2">Penjualan</th></tr></thead><tbody>{report.daily.map((day) => <tr key={day.date} className="border-t border-[#EEE7DA]"><td className="py-2 pr-3">{day.date}</td><td className="py-2 pr-3">{day.orders}</td><td className="py-2">{currency(day.sales)}</td></tr>)}</tbody></table></div> : <p className="mt-4 text-sm text-[#806448]">Belum ada penjualan pada periode ini.</p>}
              </section>
            </div>
          </>
        ) : !error ? <p className="rounded-xl border border-[#E9DFCD] bg-white p-6 text-sm text-[#806448]">Data laporan tidak tersedia.</p> : null}

        <section className="mt-7 grid gap-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="rounded-2xl border border-[#E9DFCD] bg-white p-5">
            <h2 className="font-serif text-xl font-bold">Catat pengeluaran</h2>
            <p className="mt-1 text-sm text-[#6E543C]">Pengeluaran manual masuk ke perhitungan laba pada tanggal yang dipilih.</p>
            {formError && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{formError}</p>}
            <form onSubmit={(event) => void submitExpense(event)} className="mt-4 space-y-4">
              <label className={labelClass}>Kategori<input className={`${fieldClass} mt-1 w-full`} required maxLength={60} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Contoh: Operasional" /></label>
              <label className={labelClass}>Deskripsi<input className={`${fieldClass} mt-1 w-full`} required maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>Jumlah (Rp)<input className={`${fieldClass} mt-1 w-full`} type="number" min="1" step="1" required value={amount} onChange={(event) => setAmount(event.target.value)} /></label>
                <label className={labelClass}>Tanggal<input className={`${fieldClass} mt-1 w-full`} type="datetime-local" required value={occurredAt} onChange={(event) => setOccurredAt(event.target.value)} /></label>
              </div>
              <button type="submit" disabled={saving} className="rounded-lg bg-[#4A2F1C] px-4 py-2.5 text-sm font-semibold text-[#F2C86B] disabled:opacity-50">{saving ? "Menyimpan…" : "Simpan pengeluaran"}</button>
            </form>
          </div>

          <section className="rounded-2xl border border-[#E9DFCD] bg-white p-5">
            <h2 className="font-serif text-xl font-bold">Daftar pengeluaran</h2>
            {loading ? <p role="status" className="mt-4 text-sm text-[#806448]">Memuat pengeluaran…</p> : expenses.length ? (
              <>
                <div className="mt-3 space-y-3">
                  {expenses.map((expense) => <article key={expense.id} className="flex flex-wrap justify-between gap-3 border-b border-[#EEE7DA] py-3 last:border-0"><div><p className="font-semibold">{expense.description}</p><p className="text-xs text-[#806448]">{expense.category} · {new Date(expense.occurredAt).toLocaleString("id-ID")}</p></div><strong className="text-sm">{currency(expense.amount)}</strong></article>)}
                </div>
                {pagination && <div className="mt-4 flex items-center justify-between gap-2 text-sm text-[#6E543C]"><span>{pagination.total} pengeluaran · halaman {pagination.page} dari {Math.max(1, pagination.totalPages)}</span><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-[#D7C5A8] px-3 py-2 disabled:opacity-50">Sebelumnya</button><button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-[#D7C5A8] px-3 py-2 disabled:opacity-50">Berikutnya</button></div></div>}
              </>
            ) : <p className="mt-4 text-sm text-[#806448]">Belum ada pengeluaran pada periode ini.</p>}
          </section>
        </section>
      </div>
    </main>
  );
}
