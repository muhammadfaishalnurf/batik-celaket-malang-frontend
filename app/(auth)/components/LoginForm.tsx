"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import AuthShell from "./AuthShell";
import FormError from "./FormError";
import PasswordInput from "./PasswordInput";
import { buttonClass, inputClass, labelClass } from "./authStyles";

function LoginFields() {
  const router = useRouter();
  const { user, loading, login, logout } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const canAccessAdmin = user?.role === "SUPER_ADMIN" || user?.role === "EDITOR";

  useEffect(() => {
    if (!loading && canAccessAdmin) router.replace("/admin/dashboard");
  }, [loading, canAccessAdmin, router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Username dan password wajib diisi.");
      return;
    }
    setSubmitting(true);
    const result = await login(username, password);
    if (!result.ok) {
      setError(result.message ?? "Login gagal.");
      setSubmitting(false);
      return;
    }
    if (result.user?.role !== "SUPER_ADMIN" && result.user?.role !== "EDITOR") {
      await logout(null);
      setError("Akun ini tidak memiliki akses ke dashboard admin.");
      setSubmitting(false);
      return;
    }
    router.replace("/admin/dashboard");
  }

  return (
    <AuthShell
      title="Masuk ke Akun"
      subtitle="Gunakan username dan password untuk mengakses dashboard Admin Batik Celaket."
      footer={<>Akun Admin (Editor) dibuat oleh Super Admin. Hubungi Super Admin untuk meminta akses.</>}
    >
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="username" className={labelClass}>Username</label>
        <input
          id="username"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Masukkan username"
          className={`${inputClass} border-[#E3D5BF]`}
        />
        <div className="mt-4">
          <PasswordInput
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="Masukkan password"
            autoComplete="current-password"
          />
        </div>
        <div className="mt-3 text-right">
          <button type="button" onClick={() => setError("Fitur reset password belum tersedia. Hubungi Super Admin.")} className="text-[12px] font-bold text-[#3A1F12] hover:underline">
            Lupa password?
          </button>
        </div>
        <FormError message={error} />
        <button type="submit" disabled={submitting} className={`${buttonClass} mt-5`}>
          {submitting ? "Memproses…" : "Masuk"}
        </button>
      </form>
    </AuthShell>
  );
}

export default function LoginForm() {
  return <LoginFields />;
}
