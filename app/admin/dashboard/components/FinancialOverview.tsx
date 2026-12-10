"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getFinancialReport, type FinancialReport } from "@/lib/api/finance";

const currency = (amount: number) => `Rp ${amount.toLocaleString("id-ID")}`;
const compactCurrency = (amount: number) =>
  `Rp ${new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(amount)}`;

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function currentMonthPeriod() {
  const now = new Date();
  return {
    from: localDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    to: localDate(now),
  };
}

function dateRange(from: string, to: string) {
  const dates: string[] = [];
  const date = new Date(`${from}T00:00:00.000Z`);
  const end = new Date(`${to}T00:00:00.000Z`);
  while (date <= end) {
    dates.push(date.toISOString().slice(0, 10));
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return dates;
}

function SalesChart({ report }: { report: FinancialReport }) {
  const dailyByDate = new Map(report.daily.map((day) => [day.date.slice(0, 10), day]));
  const days = dateRange(report.from, report.to).map((date) => ({
    date,
    sales: dailyByDate.get(date)?.sales ?? 0,
    orders: dailyByDate.get(date)?.orders ?? 0,
  }));
  const width = Math.max(700, days.length * 28);
  const height = 270;
  const left = 78;
  const right = 18;
  const top = 18;
  const bottom = 40;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const maximum = Math.max(1, ...days.map((day) => day.sales)) * 1.1;
  const points = days.map((day, index) => ({
    ...day,
    x: left + (days.length === 1 ? plotWidth / 2 : (index * plotWidth) / (days.length - 1)),
    y: top + plotHeight - (day.sales / maximum) * plotHeight,
  }));
  const linePath = points.map((point, index) =>
    `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
  ).join(" ");
  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  const areaPath = `${linePath} L ${lastPoint.x} ${top + plotHeight} L ${firstPoint.x} ${top + plotHeight} Z`;
  const tickSteps = [0, 1, 2, 3, 4];

  return (
    <div className="overflow-x-auto" role="region" aria-label="Grafik penjualan harian, geser untuk melihat seluruh tanggal">
      <svg
        role="img"
        aria-label={`Grafik penjualan harian dari ${report.from} sampai ${report.to}`}
        viewBox={`0 0 ${width} ${height}`}
        style={{ width, height }}
        className="max-w-none"
      >
        <defs>
          <linearGradient id="dashboard-sales-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#C49A55" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#C49A55" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {tickSteps.map((step) => {
          const y = top + plotHeight - (step / 4) * plotHeight;
          const value = (step / 4) * maximum;
          return (
            <g key={step}>
              <line x1={left} x2={width - right} y1={y} y2={y} stroke="#EEE7DA" strokeDasharray="4 4" />
              <text x={left - 10} y={y + 4} textAnchor="end" fill="#806448" fontSize="11">
                {compactCurrency(value)}
              </text>
            </g>
          );
        })}
        <path d={areaPath} fill="url(#dashboard-sales-fill)" />
        <path d={linePath} fill="none" stroke="#8A6238" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
        {points.map((point, index) => (
          <g key={point.date}>
            {index % 5 === 0 || index === points.length - 1 ? (
              <text x={point.x} y={height - 12} textAnchor="middle" fill="#806448" fontSize="11">
                {point.date.slice(8, 10)}
              </text>
            ) : null}
            {point.sales > 0 ? (
              <circle cx={point.x} cy={point.y} r="4" fill="#4A2F1C" stroke="white" strokeWidth="2">
                <title>{`${point.date}: ${currency(point.sales)} · ${point.orders} pesanan lunas`}</title>
              </circle>
            ) : null}
          </g>
        ))}
        <text x={left} y={height - 1} fill="#806448" fontSize="10">Tanggal bulan ini</text>
      </svg>
    </div>
  );
}

export default function FinancialOverview() {
  const [period] = useState(currentMonthPeriod);
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const result = await getFinancialReport(period.from, period.to);
    if (!result.ok || !result.data) {
      setReport(null);
      setError(result.message);
    } else {
      setReport(result.data);
    }
    setLoading(false);
  }, [period]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  return (
    <section className="mt-6 rounded-2xl border border-[#E9DFCD] bg-white p-5 sm:p-6" aria-labelledby="financial-overview-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="financial-overview-title" className="font-serif text-xl font-bold">Ringkasan keuangan</h2>
          <p className="mt-1 text-sm text-[#6E543C]">Penjualan lunas bulan ini · {period.from} sampai {period.to}</p>
        </div>
        <Link href="/admin/reports" className="text-sm font-semibold text-[#6E543C] underline underline-offset-4 hover:text-[#3A1F12]">
          Lihat laporan lengkap
        </Link>
      </div>

      {loading ? (
        <p role="status" className="mt-6 rounded-xl bg-[#FCFBF7] p-8 text-center text-sm text-[#6E543C]">Memuat ringkasan keuangan…</p>
      ) : error ? (
        <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <span>{error}</span>
          <button type="button" onClick={() => void load()} className="font-semibold underline">Coba lagi</button>
        </div>
      ) : report ? (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <article className="rounded-xl bg-[#FCFBF7] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#806448]">Total penjualan</p>
              <p className="mt-2 text-lg font-bold text-[#3A1F12]">{currency(report.daily.reduce((sum, day) => sum + day.sales, 0))}</p>
            </article>
            <article className="rounded-xl bg-[#FCFBF7] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#806448]">Pesanan lunas</p>
              <p className="mt-2 text-lg font-bold text-[#3A1F12]">{report.paidOrders}</p>
            </article>
            <article className="rounded-xl bg-[#FCFBF7] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#806448]">Laba bersih</p>
              <p className="mt-2 text-lg font-bold text-[#3A1F12]">
                {report.profit === null ? "Belum lengkap" : currency(report.profit)}
              </p>
            </article>
          </div>
          <div className="mt-5 rounded-xl bg-[#FCFBF7] px-2 py-4 sm:px-4">
            <h3 className="mb-2 px-2 text-sm font-semibold text-[#4A3524]">Grafik penjualan harian</h3>
            {report.daily.length ? (
              <SalesChart report={report} />
            ) : (
              <p className="px-2 py-10 text-center text-sm text-[#806448]">Belum ada pesanan lunas pada bulan ini.</p>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}
