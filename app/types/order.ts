export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PROCESSING"
  | "SHIPPED"
  | "COMPLETED"
  | "CANCELLED";

export interface AdminOrderItem {
  name: string;
  size: string;
  quantity: number;
  price: number;
  lineTotal: number;
}

export interface AdminOrder {
  id: number;
  number: string;
  status: OrderStatus;
  recipientName: string;
  phone: string;
  address: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  paymentStatus: string;
  paymentType: string | null;
  items: AdminOrderItem[];
}

export interface AdminOrderPage {
  items: AdminOrder[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
