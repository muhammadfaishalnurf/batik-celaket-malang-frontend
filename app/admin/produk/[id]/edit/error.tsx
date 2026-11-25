"use client";

export default function EditProductError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <main className="p-10 text-center"><p className="mb-4 text-sm text-red-700">Form produk gagal dimuat.</p><button onClick={retry} className="rounded-lg border px-4 py-2 text-sm">Coba lagi</button></main>;
}
