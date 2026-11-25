import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "Batik Celaket",
  description: "Batik Celaket",
};

// Jika project Anda sudah punya app/layout.tsx, cukup bungkus {children} dengan <AuthProvider>.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
