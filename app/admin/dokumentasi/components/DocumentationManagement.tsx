"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  deleteStoreGalleryImage,
  getStoreGallery,
  uploadStoreGalleryImage,
  type StoreGalleryImage,
} from "@/lib/api/store-gallery";
import { resolveApiAssetUrl } from "@/lib/api/client";

const fieldClass = "w-full rounded-lg border border-[#D7C5A8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8A6238]";

export default function DocumentationManagement() {
  const [images, setImages] = useState<StoreGalleryImage[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const result = await getStoreGallery();
    if (!result.ok || !result.data) {
      setError(result.message);
    } else {
      setImages(result.data.items);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!files.length || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    let uploaded = 0;
    for (const file of files) {
      const result = await uploadStoreGalleryImage(file, caption.trim());
      if (!result.ok || !result.data) {
        setError(`${file.name}: ${result.message}`);
        break;
      }
      uploaded += 1;
    }
    setBusy(false);
    if (uploaded) {
      setNotice(`${uploaded} foto dokumentasi berhasil diunggah.`);
      setFiles([]);
      setCaption("");
      if (fileInput.current) fileInput.current.value = "";
      await load();
    }
  }

  async function remove(image: StoreGalleryImage) {
    if (deletingId !== null || !window.confirm("Hapus foto dokumentasi ini?")) return;
    setDeletingId(image.id);
    setError("");
    setNotice("");
    const result = await deleteStoreGalleryImage(image.id);
    setDeletingId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setNotice("Foto dokumentasi berhasil dihapus.");
    setImages((current) => current.filter((item) => item.id !== image.id));
  }

  return (
    <main className="min-h-screen bg-[#FCFBF7] px-5 py-8 text-[#3A1F12] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6">
          <Link href="/admin/dashboard" className="text-sm text-[#806448] hover:underline">← Dashboard</Link>
          <h1 className="mt-2 text-3xl font-semibold">Dokumentasi Toko</h1>
          <p className="mt-1 text-sm text-[#6E543C]">Unggah foto toko dan dokumentasi pencapaian Batik Celaket.</p>
        </header>

        {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
        {error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

        <form onSubmit={(event) => void upload(event)} className="mb-7 grid gap-4 rounded-2xl border border-[#E9DFCD] bg-white p-5 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
          <label className="block text-sm font-medium">
            Pilih foto (JPG, PNG, WebP)
            <input ref={fileInput} className={`${fieldClass} mt-1`} type="file" accept="image/jpeg,image/png,image/webp" multiple
              onChange={(event) => setFiles(Array.from(event.target.files ?? []))} />
          </label>
          <label className="block text-sm font-medium">
            Keterangan (opsional, dipakai untuk semua foto)
            <input className={`${fieldClass} mt-1`} maxLength={200} value={caption} onChange={(event) => setCaption(event.target.value)} />
          </label>
          <button type="submit" disabled={!files.length || busy}
            className="rounded-lg bg-[#4A2F1C] px-5 py-2.5 text-sm font-semibold text-[#F2C86B] disabled:opacity-50">
            {busy ? "Mengunggah…" : `Unggah ${files.length || ""} foto`}
          </button>
        </form>

        <section>
          <h2 className="mb-4 font-serif text-xl font-bold">Foto dokumentasi</h2>
          {loading ? <p role="status" className="text-sm text-[#806448]">Memuat foto…</p> : images.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image) => (
                <article key={image.id} className="overflow-hidden rounded-xl border border-[#E9DFCD] bg-white">
                  <div className="relative aspect-[4/3] bg-[#F6EFE3]">
                    <Image src={resolveApiAssetUrl(image.imageUrl)} alt={image.caption || "Dokumentasi Batik Celaket"}
                      fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" unoptimized />
                  </div>
                  <div className="flex items-start justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{image.caption || "Dokumentasi toko"}</p>
                      <p className="mt-1 text-xs text-[#806448]">{new Date(image.createdAt).toLocaleDateString("id-ID")}</p>
                    </div>
                    <button type="button" disabled={deletingId === image.id} onClick={() => void remove(image)}
                      className="shrink-0 text-sm font-semibold text-red-700 hover:underline disabled:opacity-50">
                      {deletingId === image.id ? "Menghapus…" : "Hapus"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#D7C5A8] bg-white px-6 py-12 text-center text-sm text-[#806448]">
              Belum ada foto. Unggah dokumentasi toko dan pencapaian Batik Celaket di atas.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
