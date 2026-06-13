export interface Product {
  id: number;
  sku: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  customerName: string;
  productSku: string;
  productName: string;
  quantity: number;
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'FAILED';
  paymentId: number | null;
  createdAt: string;
}

export interface CreateOrderRequest {
  customerName: string;
  productSku: string;
  quantity: number;
  paymentMethod: string;
}
