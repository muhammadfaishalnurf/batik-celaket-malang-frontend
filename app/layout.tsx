import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { StoreLogoProvider } from "@/context/StoreLogoContext";

export const metadata: Metadata = {
  title: "Batik Celaket",
  description: "Batik Celaket",
  icons: {
    icon: "/icon.png",
  },
};

// Jika project Anda sudah punya app/layout.tsx, cukup bungkus {children} dengan <AuthProvider>.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          <StoreLogoProvider>{children}</StoreLogoProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
