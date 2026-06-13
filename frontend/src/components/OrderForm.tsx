import { useEffect, useState } from 'react';
import type { Product } from '../types';

interface OrderFormProps {
  products: Product[];
  selectedSku: string;
  onSubmit: (data: {
    customerName: string;
    productSku: string;
    quantity: number;
    paymentMethod: string;
  }) => Promise<void>;
  loading: boolean;
}

export function OrderForm({ products, selectedSku, onSubmit, loading }: OrderFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [sku, setSku] = useState(selectedSku);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('CARD');

  useEffect(() => {
    if (selectedSku) {
      setSku(selectedSku);
    }
  }, [selectedSku]);

  const selectedProduct = products.find((p) => p.sku === sku);
  const total = selectedProduct ? selectedProduct.price * quantity : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({ customerName, productSku: sku, quantity, paymentMethod });
    setCustomerName('');
    setQuantity(1);
  };

  return (
    <form className="order-form" onSubmit={handleSubmit}>
      <h2>Place Order</h2>
      <p className="form-subtitle">
        Order service orchestrates inventory check, payment, and stock reservation via REST.
      </p>

      <label>
        Customer Name
        <input
          type="text"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="John Doe"
          required
        />
      </label>

      <label>
        Product
        <select value={sku} onChange={(e) => setSku(e.target.value)} required>
          <option value="">Select a product</option>
          {products.map((p) => (
            <option key={p.sku} value={p.sku} disabled={p.quantity === 0}>
              {p.name} — ${p.price.toFixed(2)}
            </option>
          ))}
        </select>
      </label>

      <label>
        Quantity
        <input
          type="number"
          min={1}
          max={selectedProduct?.quantity ?? 1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          required
        />
      </label>

      <label>
        Payment Method
        <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
          <option value="CARD">Credit Card</option>
          <option value="UPI">UPI</option>
          <option value="WALLET">Wallet</option>
        </select>
      </label>

      <div className="order-total">
        <span>Total</span>
        <strong>${total.toFixed(2)}</strong>
      </div>

      <button type="submit" className="btn-primary" disabled={loading || !sku}>
        {loading ? 'Processing…' : 'Place Order'}
      </button>
    </form>
  );
}
