"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { resolveApiAssetUrl } from "@/lib/api/client";
import { deactivateProduct, deleteProductPermanently, getProduct } from "@/lib/api/products";
import type { Product } from "@/types/product";

export default function ProductDetails({ productId }: { productId: string }) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const result = await getProduct(productId);
    if (!result.ok || !result.data) setError(result.message);
    else setProduct(result.data.product);
    setLoading(false);
  }, [productId]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function deactivate() {
    if (!product || !window.confirm(`Nonaktifkan produk "${product.name}"?`)) return;
    const result = await deactivateProduct(productId);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    await load();
  }

  async function deletePermanently() {
    if (!product || !window.confirm(
      `Hapus permanen produk "${product.name}" beserta gambar, ulasan, dan favoritnya? Data produk pada riwayat pesanan lama tetap tersimpan sebagai snapshot. Tindakan ini tidak dapat dibatalkan.`,
    )) return;
    setDeleting(true);
    setError("");
    const result = await deleteProductPermanently(productId);
    setDeleting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    if ((result.data?.cleanupFailures ?? 0) > 0) {
      window.alert(result.message);
    }
    router.push("/admin/produk");
    router.refresh();
  }

  if (loading) return <div className="p-10 text-center text-sm text-[#6E543C]" role="status">Memuat produk…</div>;
  if (error && !product) return <main className="mx-auto max-w-4xl p-8"><p role="alert" className="mb-4 text-sm text-red-700">{error}</p><button onClick={() => void load()} className="mr-3 rounded-lg border px-4 py-2 text-sm">Coba lagi</button><Link href="/admin/produk" className="text-sm text-[#8A6238]">Kembali</Link></main>;
  if (!product) return <main className="p-10 text-center">Produk tidak ditemukan.</main>;

  return (
    <main className="min-h-screen bg-[#FCFBF7] px-5 py-8 text-[#3A1F12] sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/admin/produk" className="text-sm text-[#806448] hover:underline">← Daftar produk</Link>
        <header className="mb-6 mt-3 flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-sm text-[#6E543C]">{product.category.name} · {product.tag}</p><h1 className="mt-1 text-3xl font-semibold">{product.name}</h1><p className="mt-2 text-sm">Status: {product.status === "AKTIF" ? "Aktif" : "Nonaktif"}</p></div>
          <div className="flex flex-wrap gap-2"><Link href={`/admin/produk/${product.id}/edit`} className="rounded-lg border border-[#D7C5A8] px-4 py-2 text-sm font-semibold">Edit</Link>{product.status === "AKTIF" && <button type="button" onClick={() => void deactivate()} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700">Nonaktifkan</button>}<button type="button" disabled={deleting} onClick={() => void deletePermanently()} className="rounded-lg border border-red-700 bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{deleting ? "Menghapus…" : "Hapus permanen"}</button></div>
        </header>
        {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
        <section className="grid gap-6 rounded-2xl border border-[#E9DFCD] bg-white p-5 sm:grid-cols-[280px_1fr] sm:p-7">
          <div className="flex flex-wrap gap-3">{product.images.length ? product.images.map((image) => <img key={image.id} src={resolveApiAssetUrl(image.url)} alt={product.name} className="h-32 w-32 rounded-xl border object-cover" />) : <div className="flex h-40 w-full items-center justify-center rounded-xl bg-[#F6EFE3] text-sm text-[#6E543C]">Belum ada gambar</div>}</div>
          <div className="space-y-4">
            <p className="text-xl font-bold">Rp {product.price.toLocaleString("id-ID")}</p>
            <div><h2 className="font-semibold">Deskripsi</h2><p className="mt-1 whitespace-pre-line text-sm leading-6 text-[#6E543C]">{product.description}</p></div>
            <div><h2 className="font-semibold">Detail produk</h2>{product.details.length ? <ul className="mt-1 list-inside list-disc text-sm text-[#6E543C]">{product.details.map((detail) => <li key={detail}>{detail}</li>)}</ul> : <p className="mt-1 text-sm text-[#6E543C]">Tidak ada detail tambahan.</p>}</div>
            <div><h2 className="font-semibold">Stok ukuran</h2><div className="mt-2 flex flex-wrap gap-2">{product.variants.map((variant) => <span key={variant.id} className="rounded-lg bg-[#F6EFE3] px-3 py-2 text-sm">{variant.size}: {variant.stock}</span>)}</div></div>
          </div>
        </section>
      </div>
    </main>
  );
}
