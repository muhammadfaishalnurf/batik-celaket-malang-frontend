"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/types/auth";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireRole?: Role | readonly Role[];
  redirectTo?: string;
}

export default function ProtectedRoute({ children, requireRole, redirectTo = "/login" }: ProtectedRouteProps) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const allowed = Boolean(user && (!requireRole || (typeof requireRole === "string"
    ? user.role === requireRole
    : requireRole.includes(user.role))));

  useEffect(() => {
    if (!loading && !allowed) router.replace(redirectTo);
  }, [loading, allowed, redirectTo, router]);

  if (loading || !allowed) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#FAF7F2]" role="status" aria-live="polite">
        <div className="flex items-center gap-3 text-sm font-medium text-[#6E543C]">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#3D2817]/20 border-t-[#3D2817]" />
          Memeriksa sesi…
        </div>
      </div>
    );
  }
  return children;
}
