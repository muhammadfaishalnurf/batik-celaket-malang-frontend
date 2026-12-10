"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import BatikLogo from "@/components/BatikLogo";
import { useStoreLogo } from "@/context/StoreLogoContext";
import { uploadStoreLogo } from "@/lib/api/store-logo";

const fieldClass = "mt-1 w-full rounded-lg border border-[#D7C5A8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8A6238]";

export default function LogoManagement() {
  const { logoUrl, setLogoUrl } = useStoreLogo();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function chooseFile(selected: File | null) {
    setError("");
    setNotice("");
    if (!selected) {
      setFile(null);
      setPreviewUrl(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setError("Format logo harus JPG, PNG, atau WebP.");
      setFile(null);
      setPreviewUrl(null);
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    if (selected.size > 2 * 1024 * 1024) {
      setError("Ukuran file maksimal 2 MB.");
      setFile(null);
      setPreviewUrl(null);
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setNotice("");

    const result = await uploadStoreLogo(file);
    setBusy(false);
    if (!result.ok || !result.data?.logoUrl) {
      setError(result.message);
      return;
    }

    setLogoUrl(result.data.logoUrl);
    setFile(null);
    setPreviewUrl(null);
    if (fileInput.current) fileInput.current.value = "";
    setNotice(result.message);
  }

  return (
    <main className="min-h-screen bg-[#FCFBF7] px-5 py-8 text-[#3A1F12] sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6">
          <Link href="/admin/dashboard" className="text-sm text-[#806448] hover:underline">← Dashboard</Link>
          <h1 className="mt-2 text-3xl font-semibold">Logo Toko</h1>
          <p className="mt-1 text-sm text-[#6E543C]">
            Logo digunakan di dashboard, ikon tab browser, dan tampilan aplikasi mobile. Ikon aplikasi di layar utama ponsel berubah setelah versi aplikasi baru dipasang.
          </p>
        </header>

        {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
        {error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

        <section className="grid gap-6 rounded-2xl border border-[#E9DFCD] bg-white p-5 sm:grid-cols-[180px_1fr] sm:p-7">
          <div>
            <h2 className="mb-3 text-sm font-semibold">Pratinjau logo aktif</h2>
            <div className="flex h-40 w-40 items-center justify-center rounded-2xl border border-[#E9DFCD] bg-[#F6EFE3] p-3">
              <BatikLogo size={128} variant="light" />
            </div>
            {!logoUrl && <p className="mt-2 max-w-40 text-xs text-[#806448]">Logo bawaan digunakan sampai foto baru diunggah.</p>}
          </div>

          <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
            <label className="block text-sm font-medium">
              Foto logo (JPG, PNG, atau WebP; maksimal 2 MB)
              <input
                ref={fileInput}
                className={fieldClass}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => chooseFile(event.target.files?.[0] ?? null)}
              />
            </label>

            {previewUrl && (
              <div>
                <p className="mb-2 text-sm font-medium">Pratinjau foto yang dipilih</p>
                <Image
                  src={previewUrl}
                  alt="Pratinjau logo baru"
                  width={128}
                  height={128}
                  unoptimized
                  className="h-32 w-32 rounded-2xl border border-[#E9DFCD] object-cover"
                />
              </div>
            )}

            <p className="text-xs leading-5 text-[#806448]">
              Logo akan tersimpan di server gambar. Favicon web dan tampilan aplikasi mobile mengikuti logo baru setelah berhasil diunggah.
            </p>
            <button
              type="submit"
              disabled={!file || busy}
              className="self-start rounded-lg bg-[#4A2F1C] px-5 py-2.5 text-sm font-semibold text-[#F2C86B] disabled:opacity-50"
            >
              {busy ? "Mengunggah…" : "Simpan logo"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
