import { apiJson } from "@/services/ApiClient";

export interface Order {
  id: string;
  status: "PENDING" | "CONFIRMED" | "IN_TRANSIT" | "DELIVERED" | "CANCELED";
  customerId: string;
  customerName: string;
  pickupAddress: string;
  deliveryAddress: string;
  price: number;
  createdAt: string;
}

export const OrderService = {
  async getOrders(accessToken: string): Promise<Order[]> {
    return apiJson<Order[]>("/api/orders", { method: "GET", accessToken });
  },

  async createMockOrder(accessToken: string) {
    await apiJson("/api/orders/mock", { method: "POST", accessToken });
  }
};
