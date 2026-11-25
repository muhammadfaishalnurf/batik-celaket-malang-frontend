"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) router.replace(user?.role === "SUPER_ADMIN" ? "/admin/dashboard" : "/login");
  }, [loading, user, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7F2]" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#3D2817]/20 border-t-[#3D2817]" />
      <span className="sr-only">Memeriksa sesi…</span>
    </main>
  );
}
