"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { ArrowUpRight, ShoppingBag, UsersRound } from "lucide-react";
import FinancialOverview from "./components/FinancialOverview";

export default function DashboardPage() {
  const { user } = useAuth();
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#FCFBF7] px-5 py-6 sm:px-8 sm:py-8 lg:min-h-screen">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-xl bg-[#F6EFE3] px-5 py-5 sm:px-7">
          <p className="text-sm font-semibold text-[#806448]">Dashboard Admin Batik Celaket</p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-[#3A1F12] sm:text-3xl">
            Selamat datang, {user?.namaLengkap}
          </h1>
          <p className="mt-2 text-sm text-[#6E543C]">
            Kelola katalog dan akun yang digunakan pada aplikasi mobile Batik Celaket.
          </p>
        </header>

        <FinancialOverview />

        <section className="mt-6" aria-labelledby="admin-menu-title">
          <div className="mb-4">
            <h2 id="admin-menu-title" className="font-serif text-xl font-bold">Menu pengelolaan</h2>
            <p className="mt-1 text-sm text-[#6E543C]">Pilih bagian aplikasi yang ingin Anda kelola.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Link
              href="/admin/produk"
              className="group flex min-h-40 items-start gap-4 rounded-xl border border-[#E9DFCD] bg-white p-5 transition hover:border-[#B89C78] hover:shadow-sm"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F6EFE3] text-[#4A2F1C]">
                <ShoppingBag size={22} aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="flex items-center justify-between font-serif text-lg font-bold">
                  Katalog Produk
                  <ArrowUpRight size={18} className="text-[#806448] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-sm leading-6 text-[#6E543C]">
                  Kelola produk, harga, stok, dan kategori yang tersedia untuk pelanggan di aplikasi mobile.
                </span>
              </span>
            </Link>

            {user?.role === "SUPER_ADMIN" && (
              <Link
                href="/admin/pengguna"
                className="group flex min-h-40 items-start gap-4 rounded-xl border border-[#E9DFCD] bg-white p-5 transition hover:border-[#B89C78] hover:shadow-sm"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F6EFE3] text-[#4A2F1C]">
                  <UsersRound size={22} aria-hidden="true" />
                </span>
                <span className="flex-1">
                  <span className="flex items-center justify-between font-serif text-lg font-bold">
                    Pengguna & Pelanggan
                    <ArrowUpRight size={18} className="text-[#806448] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-[#6E543C]">
                    Kelola akun operator dan pelanggan yang terdaftar pada aplikasi.
                  </span>
                </span>
              </Link>
            )}
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-[#E9DFCD] bg-[#F6EFE3] p-5 sm:p-6">
          <h2 className="font-serif text-lg font-bold">Akun admin</h2>
          <p className="mt-2 text-sm text-[#6E543C]">{user?.email} · {user?.role?.replace("_", " ")}</p>
        </section>
      </div>
    </main>
  );
}
