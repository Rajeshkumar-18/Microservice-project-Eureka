import { useCallback, useEffect, useState } from 'react';
import { createOrder, fetchOrders, fetchProducts } from './api/client';
import { Header } from './components/Header';
import { OrderForm } from './components/OrderForm';
import { OrderList } from './components/OrderList';
import { ProductCard } from './components/ProductCard';
import type { Order, Product } from './types';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState<'catalog' | 'orders'>('catalog');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedSku, setSelectedSku] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [productData, orderData] = await Promise.all([fetchProducts(), fetchOrders()]);
      setProducts(productData);
      setOrders(orderData);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load data. Is the backend running?',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOrderSubmit = async (data: {
    customerName: string;
    productSku: string;
    quantity: number;
    paymentMethod: string;
  }) => {
    setSubmitting(true);
    setMessage(null);
    try {
      const order = await createOrder(data);
      setMessage({ type: 'success', text: `Order #${order.id} confirmed successfully!` });
      await loadData();
      setActiveTab('orders');
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Order failed',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      {message && (
        <div className={`toast ${message.type}`} role="alert">
          {message.text}
          <button type="button" onClick={() => setMessage(null)} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      <main className="main">
        {activeTab === 'catalog' ? (
          <div className="catalog-layout">
            <section className="products-section">
              <div className="section-header">
                <h2>Products</h2>
                <button type="button" className="btn-ghost" onClick={loadData} disabled={loading}>
                  Refresh
                </button>
              </div>
              {loading ? (
                <div className="empty-state">Loading products…</div>
              ) : (
                <div className="product-grid">
                  {products.map((product) => (
                    <ProductCard
                      key={product.sku}
                      product={product}
                      selected={selectedSku === product.sku}
                      onSelect={setSelectedSku}
                    />
                  ))}
                </div>
              )}
            </section>
            <aside className="sidebar">
              <OrderForm
                products={products}
                selectedSku={selectedSku}
                onSubmit={handleOrderSubmit}
                loading={submitting}
              />
            </aside>
          </div>
        ) : (
          <section className="orders-section">
            <div className="section-header">
              <h2>Order History</h2>
              <button type="button" className="btn-ghost" onClick={loadData} disabled={loading}>
                Refresh
              </button>
            </div>
            <OrderList orders={orders} loading={loading} />
          </section>
        )}
      </main>

      <footer className="footer">
        <span>Eureka · Spring Boot · PostgreSQL · RestTemplate</span>
      </footer>
    </div>
  );
}

export default App;
