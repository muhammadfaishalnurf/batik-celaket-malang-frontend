"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { resolveApiAssetUrl } from "@/lib/api/client";
import { createProduct, deleteProductImage, getCategories, getProduct, updateProduct, uploadProductImage } from "@/lib/api/products";
import type { Category, Product, ProductInput, ProductSize, ProductStatus, ProductTag } from "@/types/product";

const sizes: ProductSize[] = ["S", "M", "L", "XL", "XXL"];
const fieldClass = "mt-1 w-full rounded-lg border border-[#D7C5A8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8A6238]";
const labelClass = "block text-sm font-medium text-[#4A3524]";
type StockValues = Record<ProductSize, string>;
type CostValues = Record<ProductSize, string>;

function emptyStocks(): StockValues {
  return { S: "0", M: "0", L: "0", XL: "0", XXL: "0" };
}

function emptyCosts(): CostValues {
  return { S: "", M: "", L: "", XL: "", XXL: "" };
}

export default function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [createdProductId, setCreatedProductId] = useState<string | undefined>();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [tag, setTag] = useState<ProductTag>("TULIS");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<ProductStatus>("AKTIF");
  const [stocks, setStocks] = useState<StockValues>(emptyStocks);
  const [costPrices, setCostPrices] = useState<CostValues>(emptyCosts);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const [categoryResult, productResult] = await Promise.all([
      getCategories(),
      productId ? getProduct(productId) : Promise.resolve(null),
    ]);
    if (!categoryResult.ok || !categoryResult.data) {
      setError(categoryResult.message);
      setLoading(false);
      return;
    }
    setCategories(categoryResult.data.items);
    if (productId && productResult) {
      if (!productResult.ok || !productResult.data) {
        setError(productResult.message);
        setLoading(false);
        return;
      }
      const loaded = productResult.data.product;
      setProduct(loaded);
      setName(loaded.name);
      setSlug(loaded.slug);
      setCategoryId(String(loaded.category.id));
      setTag(loaded.tag);
      setPrice(String(loaded.price));
      setDescription(loaded.description);
      setDetails(loaded.details.join("\n"));
      setStatus(loaded.status);
      setStocks({ ...emptyStocks(), ...Object.fromEntries(loaded.variants.map((variant) => [variant.size, String(variant.stock)])) });
      setCostPrices({
        ...emptyCosts(),
        ...Object.fromEntries(loaded.variants.map((variant) => [
          variant.size,
          variant.costPrice == null ? "" : String(variant.costPrice),
        ])),
      });
    }
    setLoading(false);
  }, [productId]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const input: ProductInput = {
      name,
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      categoryId: Number(categoryId),
      tag,
      price: Number(price),
      description,
      details: details.split("\n").map((value) => value.trim()).filter(Boolean),
      status,
      variants: sizes.map((size) => ({
        size,
        stock: Number(stocks[size]),
        costPrice: costPrices[size] === "" ? null : Number(costPrices[size]),
      })),
    };
    const effectiveProductId = productId ?? createdProductId;
    const result = effectiveProductId ? await updateProduct(effectiveProductId, input) : await createProduct(input);
    if (!result.ok || !result.data) {
      setError(result.message);
      setSaving(false);
      return;
    }
    const saved = result.data.product;
    setCreatedProductId(String(saved.id));
    if (imageFiles.length) {
      const failedFiles: File[] = [];
      const uploadErrors: string[] = [];
      for (const file of imageFiles) {
        const imageResult = await uploadProductImage(String(saved.id), file);
        if (!imageResult.ok) {
          failedFiles.push(file);
          uploadErrors.push(`${file.name}: ${imageResult.message}`);
        }
      }
      setImageFiles(failedFiles);
      if (failedFiles.length) {
        const refreshed = await getProduct(String(saved.id));
        if (refreshed.ok && refreshed.data) setProduct(refreshed.data.product);
        else setProduct(saved);
        setError(`Produk tersimpan. ${failedFiles.length} gambar gagal diunggah; coba simpan lagi untuk mengunggah ulang. ${uploadErrors.join(" · ")}`);
        setSaving(false);
        return;
      }
    }
    router.push(`/admin/produk/${saved.id}`);
    router.refresh();
  }

  async function removeImage(imageId: number) {
    if (!product || !window.confirm("Hapus gambar produk ini?")) return;
    const result = await deleteProductImage(String(product.id), imageId);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    await load();
  }

  if (loading) return <div className="p-10 text-center text-sm text-[#6E543C]" role="status">Memuat data produk…</div>;
  if (error && (!categories.length || (productId && !product))) {
    return <div className="mx-auto max-w-3xl p-8"><p role="alert" className="mb-4 text-sm text-red-700">{error}</p><button onClick={() => void load()} className="rounded-lg border px-4 py-2 text-sm">Coba lagi</button></div>;
  }

  return (
    <main className="min-h-screen bg-[#FCFBF7] px-5 py-8 text-[#3A1F12] sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href={productId ? `/admin/produk/${productId}` : "/admin/produk"} className="text-sm text-[#806448] hover:underline">← Kembali</Link>
        <h1 className="mb-6 mt-2 text-3xl font-semibold">{productId ? "Edit Produk" : "Tambah Produk"}</h1>
        {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <form onSubmit={(event) => void submit(event)} className="space-y-5 rounded-2xl border border-[#E9DFCD] bg-white p-5 sm:p-7">
          <label className={labelClass}>Nama produk<input className={fieldClass} required minLength={3} maxLength={180} value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label className={labelClass}>Slug (opsional)<input className={fieldClass} value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="dibuat otomatis dari nama" /></label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>Kategori<select className={fieldClass} required value={categoryId} onChange={(event) => setCategoryId(event.target.value)}><option value="">Pilih kategori</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <label className={labelClass}>Jenis batik<select className={fieldClass} value={tag} onChange={(event) => setTag(event.target.value as ProductTag)}><option value="TULIS">Tulis</option><option value="MODERN">Modern</option><option value="SILK">Silk</option><option value="CAP">Cap</option></select></label>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>Harga (Rp)<input className={fieldClass} type="number" min="1" step="1" required value={price} onChange={(event) => setPrice(event.target.value)} /></label>
            <label className={labelClass}>Status<select className={fieldClass} value={status} onChange={(event) => setStatus(event.target.value as ProductStatus)}><option value="AKTIF">Aktif</option><option value="NONAKTIF">Nonaktif</option></select></label>
          </div>
          <label className={labelClass}>Deskripsi<textarea className={fieldClass} required minLength={3} rows={4} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
          <label className={labelClass}>Detail produk (satu detail per baris)<textarea className={fieldClass} rows={4} value={details} onChange={(event) => setDetails(event.target.value)} /></label>
          <fieldset><legend className={labelClass}>Stok dan harga pokok varian</legend><div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-5">{sizes.map((size) => <div key={size} className="text-sm"><label>{size} · Stok<input aria-label={`Stok ukuran ${size}`} className={fieldClass} type="number" min="0" step="1" required value={stocks[size]} onChange={(event) => setStocks({ ...stocks, [size]: event.target.value })} /></label><label className="mt-2 block">{size} · Harga pokok (Rp)<input aria-label={`Harga pokok ukuran ${size}`} className={fieldClass} type="number" min="0" step="1" value={costPrices[size]} onChange={(event) => setCostPrices({ ...costPrices, [size]: event.target.value })} placeholder="Belum diketahui" /></label></div>)}</div><p className="mt-2 text-xs text-[#806448]">Kosongkan harga pokok jika belum diketahui. Nilai ini disimpan per varian ukuran.</p></fieldset>
          {product?.images.length ? <div><p className={labelClass}>Gambar tersimpan</p><div className="mt-2 flex flex-wrap gap-3">{product.images.map((image) => <div key={image.id} className="relative"><img src={resolveApiAssetUrl(image.url)} alt={`Gambar ${product.name}`} className="h-24 w-24 rounded-lg border object-cover" /><button type="button" onClick={() => void removeImage(image.id)} className="mt-1 block text-xs font-semibold text-red-700">Hapus gambar</button></div>)}</div></div> : null}
          <label className={labelClass}>Tambah banyak gambar (JPG, PNG, WebP; maks. 2 MB per gambar)<input className={fieldClass} type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(event) => setImageFiles(Array.from(event.target.files || []))} /></label>
          {imageFiles.length > 0 && <p className="text-xs text-[#806448]">{imageFiles.length} gambar dipilih: {imageFiles.map((file) => file.name).join(", ")}</p>}
          <button type="submit" disabled={saving || !categories.length} className="rounded-xl bg-[#4A2F1C] px-5 py-3 text-sm font-semibold text-[#F2C86B] disabled:opacity-50">{saving ? "Menyimpan…" : "Simpan Produk"}</button>
        </form>
      </div>
    </main>
  );
}
