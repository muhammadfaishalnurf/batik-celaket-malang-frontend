import { apiRequest, getStoredToken, type ApiResult } from "./client";
import type { AdminOrderPage, OrderStatus } from "@/types/order";

export function getAdminOrders(input: {
  page: number;
  limit: number;
  status: OrderStatus | "SEMUA";
  archived: boolean;
}): Promise<ApiResult<AdminOrderPage>> {
  const query = new URLSearchParams({
    page: String(input.page),
    limit: String(input.limit),
    status: input.status,
    archived: String(input.archived),
  });
  return apiRequest(`/api/admin/orders?${query}`, { token: getStoredToken() });
}

export function archiveAdminOrder(id: number): Promise<ApiResult<null>> {
  return apiRequest(`/api/admin/orders/${id}/archive`, {
    method: "PATCH",
    token: getStoredToken(),
  });
}

export function restoreAdminOrder(id: number): Promise<ApiResult<null>> {
  return apiRequest(`/api/admin/orders/${id}/restore`, {
    method: "PATCH",
    token: getStoredToken(),
  });
}

export function syncAdminOrderPayment(id: number): Promise<ApiResult<{ paymentStatus: string }>> {
  return apiRequest(`/api/admin/orders/${id}/sync-payment`, {
    method: "POST",
    token: getStoredToken(),
  });
}

export function markOrderAsShipped(
  id: number,
  shipment: { carrier: string; trackingNumber: string }
): Promise<ApiResult<null>> {
  return apiRequest(`/api/admin/orders/${id}/status`, {
    method: "PATCH",
    body: { status: "SHIPPED", ...shipment },
    token: getStoredToken(),
  });
}
