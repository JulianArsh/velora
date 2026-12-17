import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CartPage() {
  const {
    cart,
    subtotal,
    discount,
    shippingFee,
    total,
    promoCode,
    updateCartQuantity,
    removeFromCart,
    applyPromoCode,
  } = useStore();

  const [codeInput, setCodeInput] = useState(promoCode);
  const [promoStatus, setPromoStatus] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    document.title = 'Shopping Bag | VELORA';
  }, []);

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoStatus(applyPromoCode(codeInput));
  };

  return (
    <div className="container page-section">
      <div style={{ paddingBottom: '2rem', borderBottom: '1px solid var(--border-subtle)', marginBottom: '2.5rem' }}>
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Your Selection</p>
        <h1 className="page-title">Shopping Bag</h1>
      </div>

      {cart.length === 0 ? (
        <div style={{ paddingBlock: '5rem', textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
          <p className="font-serif" style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>
            Your shopping bag is empty.
          </p>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Discover double-faced wool outerwear, cashmere knitwear, and tailored essentials.
          </p>
          <Link to="/shop" className="btn btn-primary">Continue Shopping</Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
            gap: 'clamp(2rem, 5vw, 4.5rem)',
            alignItems: 'start',
          }}
        >
          {/* Line Items */}
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {cart.map((item) => (
              <li
                key={item.key}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '104px 1fr',
                  gap: '1.25rem',
                  paddingBottom: '1.75rem',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <Link to={`/product/${item.slug}`}>
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: '104px', height: '138px', objectFit: 'cover', backgroundColor: 'var(--bg-secondary)' }}
                  />
                </Link>

                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                    <div>
                      <Link to={`/product/${item.slug}`} style={{ fontSize: '1rem', fontWeight: 500 }}>
                        {item.name}
                      </Link>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {item.color} &middot; Size {item.size}
                      </p>
                    </div>
                    <p style={{ fontSize: '1rem' }}>${item.price * item.quantity}</p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border-subtle)' }}>
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                        style={{ width: '36px', height: '36px', display: 'grid', placeItems: 'center' }}
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span style={{ minWidth: '34px', textAlign: 'center', fontSize: '0.875rem' }}>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                        style={{ width: '36px', height: '36px', display: 'grid', placeItems: 'center' }}
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => removeFromCart(item.key)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem' }}
                    >
                      <Trash2 size={14} aria-hidden="true" /> Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Order Summary */}
          <aside
            style={{
              padding: '2rem',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>Order Summary</h2>

            <form onSubmit={handlePromo} style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="promo-code" className="eyebrow" style={{ display: 'block', marginBottom: '0.5rem' }}>
                Privilege Code (Try VELORA10)
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  id="promo-code"
                  type="text"
                  className="input"
                  placeholder="VELORA10"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary btn-sm">Apply</button>
              </div>
              {promoStatus && (
                <p style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: promoStatus.ok ? 'var(--success)' : 'var(--danger)' }}>
                  {promoStatus.message}
                </p>
              )}
            </form>

            <div style={{ display: 'grid', gap: '0.75rem', paddingBlock: '1.25rem', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.9375rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                <span>${subtotal}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                  <span>Discount ({promoCode})</span>
                  <span>-${discount}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
                <span>{shippingFee === 0 ? 'Complimentary' : `$${shippingFee}`}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.125rem', fontWeight: 500, marginBlock: '1.25rem 1.75rem' }}>
              <span>Total</span>
              <span>${total}</span>
            </div>

            <Link to="/checkout" className="btn btn-primary btn-full">
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
