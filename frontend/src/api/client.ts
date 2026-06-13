import type { CreateOrderRequest, Order, Product } from '../types';

const API_BASE = 'http://localhost:8083/api/orders';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(body.error || `HTTP ${response.status}`);
  }
  return response.json();
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE}/products`);
  return handleResponse<Product[]>(response);
}

export async function fetchOrders(): Promise<Order[]> {
  const response = await fetch(API_BASE);
  return handleResponse<Order[]>(response);
}

export async function createOrder(request: CreateOrderRequest): Promise<Order> {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  return handleResponse<Order>(response);
}
