"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  archiveAdminOrder,
  getAdminOrders,
  markOrderAsShipped,
  restoreAdminOrder,
  syncAdminOrderPayment,
} from "@/lib/api/orders";
import type { AdminOrder, OrderStatus } from "@/types/order";

const statuses: Array<{ value: OrderStatus | "SEMUA"; label: string }> = [
  { value: "SEMUA", label: "Semua pesanan" },
  { value: "PENDING_PAYMENT", label: "Menunggu pembayaran" },
  { value: "PROCESSING", label: "Diproses" },
  { value: "SHIPPED", label: "Dikirim" },
  { value: "COMPLETED", label: "Selesai" },
  { value: "CANCELLED", label: "Dibatalkan" },
];

const inputClass = "rounded-lg border border-[#D7C5A8] bg-white px-3 py-2 text-sm outline-none focus:border-[#8A6238]";

function formatCurrency(value: number) {
  return `Rp ${value.toLocaleString("id-ID")}`;
}

function statusLabel(status: OrderStatus) {
  return statuses.find((item) => item.value === status)?.label ?? status;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "-"
    : new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function OrderManagement() {
  const [items, setItems] = useState<AdminOrder[]>([]);
  const [status, setStatus] = useState<OrderStatus | "SEMUA">("SEMUA");
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<{ page: number; total: number; totalPages: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [shipmentDetails, setShipmentDetails] = useState<Record<number, { carrier: string; trackingNumber: string }>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const result = await getAdminOrders({ page, limit: 20, status, archived: showArchived });
    if (!result.ok || !result.data) {
      setItems([]);
      setPagination(null);
      setError(result.message);
    } else {
      setItems(result.data.items);
      setPagination(result.data.pagination);
    }
    setLoading(false);
  }, [page, status, showArchived]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function shipOrder(event: React.FormEvent<HTMLFormElement>, order: AdminOrder) {
    event.preventDefault();
    const details = shipmentDetails[order.id] ?? { carrier: "", trackingNumber: "" };
    const carrier = details.carrier.trim();
    const trackingNumber = details.trackingNumber.trim();
    if (!carrier || !trackingNumber) {
      setError("Kurir dan nomor resi wajib diisi.");
      return;
    }
    setBusyId(order.id);
    setNotice("");
    setError("");
    const result = await markOrderAsShipped(order.id, { carrier, trackingNumber });
    setBusyId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setNotice(`Pesanan ${order.number} sekarang berstatus Dikirim.`);
    await load();
  }

  async function setOrderArchived(order: AdminOrder, archived: boolean) {
    const confirmation = archived
      ? `Arsipkan pesanan #${order.number}? Data dan status pembayaran tetap tersimpan; pesanan tidak dibatalkan.`
      : `Pulihkan pesanan #${order.number} ke daftar aktif?`;
    if (!window.confirm(confirmation)) return;

    setBusyId(order.id);
    setNotice("");
    setError("");
    const result = archived
      ? await archiveAdminOrder(order.id)
      : await restoreAdminOrder(order.id);
    setBusyId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    setNotice(archived
      ? `Pesanan #${order.number} dipindahkan ke arsip.`
      : `Pesanan #${order.number} dipulihkan.`);
    await load();
  }

  async function syncOrderPayment(order: AdminOrder) {
    setBusyId(order.id);
    setNotice("");
    setError("");
    const result = await syncAdminOrderPayment(order.id);
    setBusyId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    setNotice(result.message);
    await load();
  }

  return (
    <main className="min-h-screen bg-[#FCFBF7] px-5 py-8 text-[#3A1F12] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href="/admin/dashboard" className="text-sm text-[#806448] hover:underline">← Dashboard</Link>
            <h1 className="mt-2 text-3xl font-semibold">Pesanan</h1>
            <p className="mt-1 text-sm text-[#6E543C]">Kelola pembayaran dan proses pengiriman pesanan pelanggan.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="flex items-center gap-2 text-sm font-medium">
              Daftar
              <select
                className={inputClass}
                value={showArchived ? "archived" : "active"}
                onChange={(event) => {
                  setPage(1);
                  setShowArchived(event.target.value === "archived");
                }}
              >
                <option value="active">Pesanan aktif</option>
                <option value="archived">Arsip</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              Filter status
              <select
                className={inputClass}
                value={status}
                onChange={(event) => {
                  setPage(1);
                  setStatus(event.target.value as OrderStatus | "SEMUA");
                }}
              >
                {statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
          </div>
        </header>

        <p className="mb-4 rounded-lg border border-[#E9DFCD] bg-white p-3 text-xs text-[#6E543C]">
          Arsip hanya menyembunyikan pesanan dari daftar aktif. Data dan status pembayaran tetap tersimpan; mengarsipkan tidak membatalkan atau mengembalikan pembayaran.
        </p>
        {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}

        {loading ? (
          <div className="rounded-2xl border border-[#E9DFCD] bg-white p-8 text-center text-sm text-[#6E543C]" role="status">Memuat pesanan…</div>
        ) : error ? (
          <button type="button" onClick={() => void load()} className="rounded-lg border border-[#D7C5A8] px-4 py-2 text-sm font-semibold">Coba lagi</button>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-[#E9DFCD] bg-white p-10 text-center text-sm text-[#6E543C]">
            {showArchived ? "Belum ada pesanan di arsip." : "Belum ada pesanan pada kategori ini."}
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {items.map((order) => (
                <article key={order.id} className="rounded-2xl border border-[#E9DFCD] bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEE7DA] pb-4">
                    <div>
                      <h2 className="font-semibold">#{order.number}</h2>
                      <p className="mt-1 text-xs text-[#806448]">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#F6EFE3] px-3 py-1 text-xs font-semibold text-[#6E543C]">
                        {statusLabel(order.status)} · Pembayaran {order.paymentStatus === "PAID" ? "Lunas" : order.paymentStatus}
                      </span>
                      {!showArchived && order.status === "PENDING_PAYMENT" && order.paymentStatus === "PENDING" && (
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => void syncOrderPayment(order)}
                          className="rounded-lg border border-[#D7C5A8] px-3 py-1.5 text-xs font-semibold hover:bg-[#F6EFE3] disabled:opacity-50"
                        >
                          {busyId === order.id ? "Memeriksa…" : "Periksa Midtrans"}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => void setOrderArchived(order, !showArchived)}
                        className="rounded-lg border border-[#D7C5A8] px-3 py-1.5 text-xs font-semibold hover:bg-[#F6EFE3] disabled:opacity-50"
                      >
                        {busyId === order.id ? "Menyimpan…" : showArchived ? "Pulihkan" : "Arsipkan"}
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-5 py-4 md:grid-cols-[1fr_1fr_1.2fr]">
                    <section>
                      <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-[#806448]">Pelanggan</h3>
                      <p className="text-sm font-semibold">{order.customerName}</p>
                      <p className="text-sm text-[#6E543C]">{order.customerEmail}</p>
                    </section>
                    <section>
                      <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-[#806448]">Penerima</h3>
                      <p className="text-sm font-semibold">{order.recipientName} · {order.phone}</p>
                      <p className="text-sm text-[#6E543C]">{order.address}</p>
                    </section>
                    <section>
                      <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-[#806448]">Item</h3>
                      <ul className="space-y-1 text-sm">
                        {order.items.map((item, index) => (
                          <li key={`${item.name}-${item.size}-${index}`}>
                            {item.name} · {item.size} × {item.quantity} <span className="text-[#6E543C]">({formatCurrency(item.lineTotal)})</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-2 text-sm font-bold">Total {formatCurrency(order.total)}</p>
                    </section>
                  </div>

                  {order.status === "PROCESSING" && (
                    <form onSubmit={(event) => void shipOrder(event, order)} className="grid gap-3 border-t border-[#EEE7DA] pt-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                      <label className="text-sm font-medium">Kurir
                        <input
                          className={`${inputClass} mt-1 w-full`}
                          required
                          maxLength={60}
                          value={shipmentDetails[order.id]?.carrier ?? ""}
                          onChange={(event) => setShipmentDetails({
                            ...shipmentDetails,
                            [order.id]: { carrier: event.target.value, trackingNumber: shipmentDetails[order.id]?.trackingNumber ?? "" },
                          })}
                          placeholder="Contoh: JNE"
                        />
                      </label>
                      <label className="text-sm font-medium">Nomor resi
                        <input
                          className={`${inputClass} mt-1 w-full`}
                          required
                          maxLength={100}
                          value={shipmentDetails[order.id]?.trackingNumber ?? ""}
                          onChange={(event) => setShipmentDetails({
                            ...shipmentDetails,
                            [order.id]: { carrier: shipmentDetails[order.id]?.carrier ?? "", trackingNumber: event.target.value },
                          })}
                          placeholder="Masukkan nomor pelacakan"
                        />
                      </label>
                      <button
                        type="submit"
                        disabled={busyId === order.id}
                        className="rounded-lg bg-[#4A2F1C] px-4 py-2 text-sm font-semibold text-[#F2C86B] hover:bg-[#3A2314] disabled:opacity-50"
                      >
                        {busyId === order.id ? "Menyimpan…" : "Tandai Dikirim"}
                      </button>
                    </form>
                  )}
                </article>
              ))}
            </div>
            {pagination && (
              <div className="mt-4 flex items-center justify-between text-sm text-[#6E543C]">
                <span>{pagination.total} pesanan · halaman {pagination.page} dari {Math.max(1, pagination.totalPages)}</span>
                <div className="flex gap-2">
                  <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-[#D7C5A8] px-3 py-2 disabled:opacity-50">Sebelumnya</button>
                  <button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-[#D7C5A8] px-3 py-2 disabled:opacity-50">Berikutnya</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
