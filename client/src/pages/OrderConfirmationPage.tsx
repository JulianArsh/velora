import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId) ?? orders[0];

  useEffect(() => {
    document.title = `Order Confirmed ${order?.id ?? ''} | VELORA`;
  }, [order?.id]);

  if (!order) {
    return (
      <div className="container page-section" style={{ textAlign: 'center' }}>
        <h1 className="page-title">Order Not Found</h1>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container page-section" style={{ maxWidth: '760px' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <CheckCircle2 size={42} strokeWidth={1.25} style={{ marginInline: 'auto', marginBottom: '1.25rem', color: 'var(--success)' }} aria-hidden="true" />
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Order Confirmed</p>
        <h1 className="page-title" style={{ marginBottom: '0.75rem' }}>Thank You for Your Order</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Reference <strong>{order.id}</strong> &middot; Confirmation sent to <strong>{order.email}</strong>
        </p>
      </div>

      <div style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-subtle)', marginBottom: '1.25rem' }}>
          <div>
            <p className="eyebrow">Shipping To</p>
            <p style={{ fontSize: '0.9375rem', marginTop: '0.25rem' }}>{order.shippingAddress}</p>
          </div>
          <div>
            <p className="eyebrow">Estimated Delivery</p>
            <p style={{ fontSize: '0.9375rem', marginTop: '0.25rem' }}>{order.estimatedDelivery}</p>
          </div>
        </div>

        <ul style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
          {order.items.map((item, idx) => (
            <li key={idx} style={{ display: 'grid', gridTemplateColumns: '64px 1fr auto', gap: '1rem', alignItems: 'center' }}>
              <img src={item.image} alt={item.name} style={{ width: '64px', height: '84px', objectFit: 'cover' }} />
              <div>
                <p style={{ fontWeight: 500 }}>{item.name}</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  {item.color} &middot; Size {item.size} &middot; Qty {item.quantity}
                </p>
              </div>
              <span>${item.price * item.quantity}</span>
            </li>
          ))}
        </ul>

        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', fontSize: '1.125rem', fontWeight: 500 }}>
          <span>Total Paid</span>
          <span>${order.total}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
        <Link to={`/track-order?id=${order.id}`} className="btn btn-primary">
          Track Order Status
        </Link>
        <Link to="/shop" className="btn btn-secondary">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
