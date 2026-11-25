"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getCategories, getProducts } from "@/lib/api/products";
import type { Category, Product, ProductPage } from "@/types/product";

const inputClass = "rounded-lg border border-[#D7C5A8] bg-white px-3 py-2 text-sm outline-none focus:border-[#8A6238]";

export default function ProductList() {
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<ProductPage["pagination"] | null>(null);
  const [query, setQuery] = useState({ q: "", tag: "", category: "", status: "SEMUA" });
  const [draft, setDraft] = useState(query);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const loadCategories = useCallback(async () => {
    const result = await getCategories();
    if (!result.ok || !result.data) {
      setCategoryError(result.message);
      return;
    }
    setCategoryError("");
    setCategories(result.data.items);
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(async () => {
      const result = await getCategories();
      if (!active) return;
      if (!result.ok || !result.data) setCategoryError(result.message);
      else setCategories(result.data.items);
    });
    return () => {
      active = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const result = await getProducts({ ...query, page, limit: 10 });
    if (!result.ok || !result.data) {
      setError(result.message);
      setItems([]);
      setPagination(null);
    } else {
      setItems(result.data.items);
      setPagination(result.data.pagination);
    }
    setLoading(false);
  }, [page, query]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setQuery(draft);
  }

  return (
    <main className="min-h-screen bg-[#FCFBF7] px-5 py-8 text-[#3A1F12] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/admin/dashboard" className="text-sm text-[#806448] hover:underline">← Dashboard</Link>
            <h1 className="mt-2 text-3xl font-semibold">Produk</h1>
            <p className="mt-1 text-sm text-[#6E543C]">Kelola katalog produk Batik Celaket.</p>
          </div>
          <Link href="/admin/produk/tambah" className="rounded-xl bg-[#4A2F1C] px-5 py-3 text-sm font-semibold text-[#F2C86B] hover:bg-[#3A2314]">
            Tambah Produk
          </Link>
        </header>

        <form onSubmit={applyFilters} className="mb-5 grid gap-3 rounded-2xl border border-[#E9DFCD] bg-[#F6EFE3] p-4 md:grid-cols-[2fr_1fr_1fr_1fr_auto]">
          <input className={inputClass} aria-label="Cari produk" placeholder="Cari nama produk…" value={draft.q}
            onChange={(event) => setDraft({ ...draft, q: event.target.value })} />
          <select className={inputClass} aria-label="Filter tag" value={draft.tag}
            onChange={(event) => setDraft({ ...draft, tag: event.target.value })}>
            <option value="">Semua tag</option>
            <option value="TULIS">Tulis</option><option value="MODERN">Modern</option>
            <option value="SILK">Silk</option><option value="CAP">Cap</option>
          </select>
          <select className={inputClass} aria-label="Filter kategori" value={draft.category}
            onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
            <option value="">Semua kategori</option>
            {categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}
          </select>
          <select className={inputClass} aria-label="Filter status" value={draft.status}
            onChange={(event) => setDraft({ ...draft, status: event.target.value })}>
            <option value="SEMUA">Semua status</option><option value="AKTIF">Aktif</option><option value="NONAKTIF">Nonaktif</option>
          </select>
          <button type="submit" className="rounded-lg bg-[#8A6238] px-5 py-2 text-sm font-semibold text-white">Terapkan</button>
        </form>

        {categoryError && <p role="alert" className="mb-4 text-sm text-red-700">{categoryError} <button type="button" onClick={() => void loadCategories()} className="font-semibold underline">Coba lagi</button></p>}
        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
        {loading ? (
          <div className="rounded-2xl border border-[#E9DFCD] bg-white p-8 text-center text-sm text-[#6E543C]" role="status">Memuat produk…</div>
        ) : error ? (
          <button type="button" onClick={() => void load()} className="rounded-lg border border-[#D7C5A8] px-4 py-2 text-sm font-semibold">Coba lagi</button>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-[#E9DFCD] bg-white p-10 text-center text-sm text-[#6E543C]">Belum ada produk yang sesuai.</div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl border border-[#E9DFCD] bg-white">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-[#F6EFE3] text-[#6E543C]">
                  <tr><th className="px-5 py-3">Nama produk</th><th className="px-5 py-3">Kategori</th><th className="px-5 py-3">Tag</th><th className="px-5 py-3">Harga</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Aksi</th></tr>
                </thead>
                <tbody className="divide-y divide-[#EEE7DA]">
                  {items.map((product) => (
                    <tr key={product.id}>
                      <td className="px-5 py-4 font-semibold">{product.name}</td>
                      <td className="px-5 py-4">{product.category.name}</td>
                      <td className="px-5 py-4">{product.tag}</td>
                      <td className="px-5 py-4">Rp {product.price.toLocaleString("id-ID")}</td>
                      <td className="px-5 py-4">{product.status === "AKTIF" ? "Aktif" : "Nonaktif"}</td>
                      <td className="px-5 py-4"><Link href={`/admin/produk/${product.id}`} className="font-semibold text-[#8A6238] hover:underline">Detail</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pagination && (
              <div className="mt-4 flex items-center justify-between text-sm text-[#6E543C]">
                <span>{pagination.total} produk · halaman {pagination.page} dari {Math.max(1, pagination.totalPages)}</span>
                <div className="flex gap-2">
                  <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-[#D7C5A8] px-3 py-2 disabled:opacity-50">Sebelumnya</button>
                  <button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-[#D7C5A8] px-3 py-2 disabled:opacity-50">Berikutnya</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
