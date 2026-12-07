export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  fulfillmentType: "delivery" | "pickup";
  deliveryAddress: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    complement?: string;
  } | null;
  subtotal: number;
  deliveryFee: number;
  total: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  items: {
    id: string;
    productId: string | null;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
}

export interface GetOrdersResponse {
  orders: Order[];
}
