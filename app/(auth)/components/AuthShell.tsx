import type { ReactNode } from "react";
import { DM_Serif_Display, Manrope } from "next/font/google";
import BatikLogo from "@/components/BatikLogo";

const serif = DM_Serif_Display({ subsets: ["latin"], weight: "400", display: "swap" });
const sans = Manrope({ subsets: ["latin"], display: "swap" });

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export default function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <main className={`${sans.className} flex min-h-screen w-full items-center justify-center bg-[#FCFBF7] px-4 py-10 text-[#3A1F12]`}>
      <section className="w-full max-w-[410px] rounded-[28px] border border-[#E9DFCD] bg-[#F6EFE3] p-7 shadow-[0_18px_40px_-18px_rgba(74,47,28,0.25)]">
        <div className="flex items-center gap-3">
          <BatikLogo size={54} />
          <span className={`${serif.className} text-[25px] leading-none text-[#3A1F12]`}>Batik Celaket</span>
        </div>
        <h1 className={`${serif.className} mt-7 text-[33px] leading-tight text-[#3A1F12]`}>{title}</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#6E543C]">{subtitle}</p>
        <div className="mt-6">{children}</div>
        <p className="mt-6 text-center text-[12.5px] text-[#7A6149]">{footer}</p>
      </section>
    </main>
  );
}
