"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Image as ImageIcon, ImagePlus, LayoutDashboard, LogOut, Menu, ShoppingBag, TicketPercent, UsersRound, WalletCards, X, type LucideIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import BatikLogo from "@/components/BatikLogo";

type NavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  superAdminOnly?: boolean;
};

type NavigationSection = {
  label?: string;
  items: NavigationItem[];
};

const navigation: NavigationSection[] = [
  {
    items: [{ href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "MANAJEMEN TOKO",
    items: [
      { href: "/admin/produk", label: "Produk", icon: ShoppingBag },
      { href: "/admin/dokumentasi", label: "Dokumentasi Toko", icon: ImagePlus },
      { href: "/admin/logo", label: "Logo Toko", icon: ImageIcon },
    ],
  },
  {
    label: "TRANSAKSI",
    items: [
      { href: "/admin/pesanan", label: "Pesanan", icon: ClipboardList },
      { href: "/admin/reports", label: "Laporan Keuangan", icon: WalletCards },
      { href: "/admin/vouchers", label: "Voucher", icon: TicketPercent },
    ],
  },
  {
    label: "MANAJEMEN PENGGUNA",
    items: [{ href: "/admin/pengguna", label: "Pengguna", icon: UsersRound, superAdminOnly: true }],
  },
];

function roleLabel(role?: string) {
  if (!role) return "Admin";
  return role.replace("_", " ");
}

export default function AdminShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const sections = navigation
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => !item.superAdminOnly || user?.role === "SUPER_ADMIN"),
    }))
    .filter((section) => section.items.length > 0);

  function renderNavigation(onNavigate?: () => void) {
    return (
      <nav aria-label="Menu admin" className="space-y-4 overflow-y-auto px-3 py-5">
        {sections.map((section, index) => (
          <div
            key={section.label ?? "dashboard"}
            className={index > 0 ? "border-t border-white/15 pt-4" : undefined}
          >
            {section.label && (
              <h2 className="px-3 pb-2 text-[11px] font-bold tracking-wide text-[#D4C1A9]">
                {section.label}
              </h2>
            )}
            <div className="space-y-1">
              {section.items.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || (href !== "/admin/dashboard" && pathname.startsWith(`${href}/`));
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={onNavigate}
                    className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition-colors ${
                      active ? "bg-[#9B8C7F] text-white" : "text-[#E9DCC9] hover:bg-white/10"
                    }`}
                  >
                    <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    );
  }

  function renderAccount() {
    return (
      <div className="flex items-center gap-3 border-t border-white/15 px-5 py-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#E9DCC9] text-[#E9DCC9]">
          <UsersRound size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold uppercase tracking-wide text-[#F4E9D8]">{roleLabel(user?.role)}</p>
          <p className="truncate text-xs text-[#D4C1A9]">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="rounded-md p-2 text-[#E9DCC9] hover:bg-white/10"
          aria-label="Keluar"
          title="Keluar"
        >
          <LogOut size={18} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FCFBF7] text-[#3A1F12] lg:flex">
      <aside className="sticky top-0 z-30 hidden h-screen w-[240px] shrink-0 flex-col bg-[#4A2F1C] lg:flex">
        <Link href="/admin/dashboard" className="flex h-[106px] flex-col items-center justify-center bg-[#F6EFE3]">
          <BatikLogo size={46} />
          <span className="mt-1 font-serif text-lg font-bold text-[#3A1F12]">Batik Celaket</span>
        </Link>
        <div className="flex flex-1 flex-col justify-between">
          {renderNavigation()}
          {renderAccount()}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E9DFCD] bg-[#F6EFE3] px-4 lg:hidden">
          <Link href="/admin/dashboard" className="flex items-center gap-2 font-serif text-base font-bold">
            <BatikLogo size={36} />
            Batik Celaket
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-lg p-2 text-[#4A2F1C] hover:bg-[#E9DFCD]"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            aria-controls="admin-mobile-menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </header>

        {menuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 h-full w-full bg-black/40"
              aria-label="Tutup menu"
              onClick={() => setMenuOpen(false)}
            />
            <aside id="admin-mobile-menu" className="relative flex min-h-full w-[min(82vw,300px)] flex-col bg-[#4A2F1C] shadow-xl">
              <Link
                href="/admin/dashboard"
                onClick={() => setMenuOpen(false)}
                className="flex h-[106px] flex-col items-center justify-center bg-[#F6EFE3]"
              >
                <BatikLogo size={46} />
                <span className="mt-1 font-serif text-lg font-bold text-[#3A1F12]">Batik Celaket</span>
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                {renderNavigation(() => setMenuOpen(false))}
                {renderAccount()}
              </div>
            </aside>
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
