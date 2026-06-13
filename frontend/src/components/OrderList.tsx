import type { Order } from '../types';

interface OrderListProps {
  orders: Order[];
  loading: boolean;
}

function statusClass(status: Order['status']) {
  switch (status) {
    case 'CONFIRMED':
      return 'status confirmed';
    case 'FAILED':
      return 'status failed';
    default:
      return 'status pending';
  }
}

export function OrderList({ orders, loading }: OrderListProps) {
  if (loading) {
    return <div className="empty-state">Loading orders…</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <p>No orders yet</p>
        <span>Place your first order from the catalog tab.</span>
      </div>
    );
  }

  const sorted = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="order-list">
      {sorted.map((order) => (
        <article key={order.id} className="order-row">
          <div className="order-row-main">
            <div>
              <span className="order-id">#{order.id}</span>
              <h3>{order.productName}</h3>
              <p className="order-meta">
                {order.customerName} · Qty {order.quantity} · {order.productSku}
              </p>
            </div>
            <div className="order-row-right">
              <span className={statusClass(order.status)}>{order.status}</span>
              <strong>${order.totalAmount.toFixed(2)}</strong>
            </div>
          </div>
          <div className="order-row-footer">
            <span>{new Date(order.createdAt).toLocaleString()}</span>
            {order.paymentId && <span>Payment #{order.paymentId}</span>}
          </div>
        </article>
      ))}
    </div>
  );
}
