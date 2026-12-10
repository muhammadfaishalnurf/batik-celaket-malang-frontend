"use client";

import Image from "next/image";
import { useStoreLogo } from "@/context/StoreLogoContext";
import { resolveApiAssetUrl } from "@/lib/api/client";

interface BatikLogoProps {
  size?: number;
  /** "dark-card": kotak cokelat tua + bunga emas (default, sama seperti halaman login). "light": kotak krem + bunga cokelat. */
  variant?: "dark-card" | "light";
  className?: string;
}

export default function BatikLogo({ size = 48, variant = "dark-card", className }: BatikLogoProps) {
  const { logoUrl } = useStoreLogo();
  const dark = variant === "dark-card";
  const bg = dark ? "#4A2F1C" : "#F3ECE0";
  const stroke = dark ? "#F2C86B" : "#4A2F1C";

  if (logoUrl) {
    return (
      <Image
        src={resolveApiAssetUrl(logoUrl)}
        width={size}
        height={size}
        alt="Logo Batik Celaket"
        className={`rounded-[27%] object-cover ${className ?? ""}`}
        unoptimized
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="Logo Batik Celaket"
      className={className}
    >
      <rect width="48" height="48" rx="13" fill={bg} />
      <g fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" transform="translate(24 24)">
        <ellipse rx="5.4" ry="11.6" />
        <ellipse rx="5.4" ry="11.6" transform="rotate(45)" />
        <ellipse rx="5.4" ry="11.6" transform="rotate(90)" />
        <ellipse rx="5.4" ry="11.6" transform="rotate(135)" />
        <circle r="2.6" />
      </g>
    </svg>
  );
}
