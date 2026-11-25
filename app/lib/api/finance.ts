import { apiRequest, getStoredToken, type ApiResult } from "./client";

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Expense {
  id: number;
  category: string;
  description: string;
  amount: number;
  occurredAt: string;
}

export interface FinancialReport {
  from: string;
  to: string;
  productRevenue: number;
  shippingIncome: number;
  discounts: number;
  costOfGoods: number;
  expenses: number;
  profit: number | null;
  incompleteCostItems: number;
  paidOrders: number;
  expensesByCategory: Array<{ category: string; amount: number }>;
  daily: Array<{ date: string; sales: number; orders: number }>;
}

export interface PagedItems<T> {
  items: T[];
  pagination: Pagination;
}

export function getFinancialReport(from: string, to: string): Promise<ApiResult<FinancialReport>> {
  const query = new URLSearchParams({ from, to });
  return apiRequest(`/api/admin/reports/financial?${query}`, { token: getStoredToken() });
}

export function getExpenses(input: {
  from: string;
  to: string;
  page: number;
  limit: number;
}): Promise<ApiResult<PagedItems<Expense>>> {
  const query = new URLSearchParams({
    from: input.from,
    to: input.to,
    page: String(input.page),
    limit: String(input.limit),
  });
  return apiRequest(`/api/admin/expenses?${query}`, { token: getStoredToken() });
}

export function createExpense(input: {
  category: string;
  description: string;
  amount: number;
  occurredAt: string;
}): Promise<ApiResult<Expense>> {
  return apiRequest("/api/admin/expenses", {
    method: "POST",
    body: input,
    token: getStoredToken(),
  });
}
