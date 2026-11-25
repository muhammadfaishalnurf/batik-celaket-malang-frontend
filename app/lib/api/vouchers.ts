import { apiRequest, getStoredToken, type ApiResult } from "./client";
import type { PagedItems } from "./finance";

export type DiscountType = "FIXED" | "PERCENT";

export interface Voucher {
  id: number;
  code: string;
  name: string;
  discountType: DiscountType;
  discountValue: number;
  minimumSubtotal: number;
  maximumDiscount: number | null;
  totalQuota: number;
  usedQuota: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export interface VoucherInput {
  code: string;
  name: string;
  discountType: DiscountType;
  discountValue: number;
  minimumSubtotal: number;
  maximumDiscount: number | null;
  totalQuota: number;
  startsAt: string;
  endsAt: string;
}

export function getVouchers(page: number, limit: number): Promise<ApiResult<PagedItems<Voucher>>> {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  return apiRequest(`/api/admin/vouchers?${query}`, { token: getStoredToken() });
}

export function createVoucher(input: VoucherInput): Promise<ApiResult<Voucher>> {
  return apiRequest("/api/admin/vouchers", {
    method: "POST",
    body: input,
    token: getStoredToken(),
  });
}

export function updateVoucher(
  id: number,
  input: VoucherInput & { isActive: boolean }
): Promise<ApiResult<Voucher>> {
  return apiRequest(`/api/admin/vouchers/${id}`, {
    method: "PATCH",
    body: input,
    token: getStoredToken(),
  });
}
