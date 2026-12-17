import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const STAGES = ['Confirmed', 'Atelier Preparing', 'In Transit', 'Delivered'] as const;

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const { orders } = useStore();
  const [orderIdInput, setOrderIdInput] = useState(searchParams.get('id') ?? orders[0]?.id ?? 'VLR-2026-8419');
  const [activeOrderId, setActiveOrderId] = useState(searchParams.get('id') ?? orders[0]?.id ?? 'VLR-2026-8419');

  useEffect(() => {
    document.title = 'Order Tracking | VELORA';
  }, []);

  const matchedOrder = orders.find((o) => o.id.toLowerCase() === activeOrderId.trim().toLowerCase());
  const stageIndex = matchedOrder ? STAGES.indexOf(matchedOrder.status) : -1;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveOrderId(orderIdInput);
  };

  return (
    <div className="container page-section" style={{ maxWidth: '820px' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Concierge Logistics</p>
        <h1 className="page-title" style={{ marginBottom: '0.75rem' }}>Order Tracking</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Enter your VELORA order reference (for example, <code>{orders[0]?.id ?? 'VLR-2026-8419'}</code>) to view live dispatch progress.
        </p>
      </div>

      <form onSubmit={handleLookup} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
        <label htmlFor="track-id" className="visually-hidden">Order Reference</label>
        <input
          id="track-id"
          type="text"
          required
          className="input"
          value={orderIdInput}
          onChange={(e) => setOrderIdInput(e.target.value)}
          placeholder="VLR-2026-8419"
          style={{ flex: '1 1 260px' }}
        />
        <button type="submit" className="btn btn-primary">Track Order</button>
      </form>

      {matchedOrder ? (
        <div style={{ padding: '2rem', border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
            <div>
              <p className="eyebrow">Order Reference</p>
              <h2 className="section-title" style={{ marginTop: '0.25rem' }}>{matchedOrder.id}</h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p className="eyebrow">Estimated Delivery</p>
              <p style={{ fontWeight: 500, marginTop: '0.25rem' }}>{matchedOrder.estimatedDelivery}</p>
            </div>
          </div>

          {/* 4-Stage Timeline */}
          <ol
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '1rem',
              marginBottom: '2.5rem',
            }}
          >
            {STAGES.map((stage, idx) => {
              const reached = idx <= stageIndex;
              return (
                <li
                  key={stage}
                  aria-current={idx === stageIndex ? 'step' : undefined}
                  style={{
                    paddingTop: '0.875rem',
                    borderTop: reached ? '2px solid var(--border-strong)' : '2px solid var(--border-subtle)',
                    opacity: reached ? 1 : 0.45,
                  }}
                >
                  <p className="eyebrow" style={{ marginBottom: '0.25rem' }}>0{idx + 1}</p>
                  <p style={{ fontSize: '0.875rem', fontWeight: idx === stageIndex ? 600 : 400 }}>{stage}</p>
                </li>
              );
            })}
          </ol>

          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Destination: {matchedOrder.shippingAddress}
          </p>

          <ul style={{ display: 'grid', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
            {matchedOrder.items.map((item, i) => (
              <li key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span>{item.name} ({item.color}, {item.size}) &times; {item.quantity}</span>
                <span>${item.price * item.quantity}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div style={{ padding: '2.5rem', textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
          <p className="font-serif" style={{ fontSize: '1.375rem', marginBottom: '0.5rem' }}>
            Order reference not found
          </p>
          <p style={{ color: 'var(--text-secondary)' }}>
            Please verify your reference number or try <strong>{orders[0]?.id ?? 'VLR-2026-8419'}</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
