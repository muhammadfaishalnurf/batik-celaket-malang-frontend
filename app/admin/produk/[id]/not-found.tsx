import Link from "next/link";

export default function ProductNotFound() {
  return <main className="p-10 text-center"><h1 className="text-2xl font-semibold">Produk tidak ditemukan</h1><Link className="mt-4 inline-block text-[#8A6238] hover:underline" href="/admin/produk">Kembali ke daftar produk</Link></main>;
}
