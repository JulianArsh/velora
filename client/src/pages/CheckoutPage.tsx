import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CheckoutPage() {
  const { cart, subtotal, discount, shippingFee, total, user, placeOrder } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState(user?.email ?? '');
  const [fullName, setFullName] = useState(user?.name ?? '');
  const [address, setAddress] = useState(user?.savedAddress ?? '');
  const [postalCode, setPostalCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Checkout | VELORA';
  }, []);

  if (cart.length === 0) {
    return (
      <div className="container page-section" style={{ textAlign: 'center', paddingBlock: '6rem' }}>
        <h1 className="page-title" style={{ marginBottom: '1rem' }}>Your Bag is Empty</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Add pieces to your shopping bag before proceeding to checkout.
        </p>
        <Link to="/shop" className="btn btn-primary">Return to Shop</Link>
      </div>
    );
  }

  const activeShipping = shippingMethod === 'express' ? 25 : shippingFee;
  const finalTotal = Math.max(0, subtotal - discount + activeShipping);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const cleanDigits = cardNumber.replace(/\D/g, '');
    const cardLast4 = cleanDigits.length >= 4 ? cleanDigits.slice(-4) : '4242';
    const order = await placeOrder({
      email,
      shippingAddress: `${address}${postalCode ? `, ${postalCode}` : ''}`,
      shippingMethod,
      cardLast4,
    });
    navigate(`/order-confirmation/${order.id}`);
  };

  return (
    <div className="container page-section">
      <div style={{ paddingBottom: '2rem', borderBottom: '1px solid var(--border-subtle)', marginBottom: '2.5rem' }}>
        <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Secure Checkout</p>
        <h1 className="page-title">Complete Your Order</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
          gap: 'clamp(2rem, 5vw, 4.5rem)',
          alignItems: 'start',
        }}
      >
        {/* Checkout Form Fields */}
        <div>
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 className="section-title" style={{ fontSize: '1.375rem', marginBottom: '1.25rem' }}>
              1. Contact &amp; Shipping
            </h2>

            <div className="field">
              <label htmlFor="chk-email">Email Address</label>
              <input
                id="chk-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <span className="error-msg">Please enter a valid email address.</span>
            </div>

            <div className="field">
              <label htmlFor="chk-name">Full Name</label>
              <input
                id="chk-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                className="input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Elena Vance"
              />
              <span className="error-msg">Please enter your full name.</span>
            </div>

            <div className="field">
              <label htmlFor="chk-address">Shipping Address</label>
              <textarea
                id="chk-address"
                name="street-address"
                required
                autoComplete="street-address"
                className="textarea"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address, apartment, city, country"
                style={{ minHeight: '84px' }}
              />
              <span className="error-msg">Please enter your delivery address.</span>
            </div>

            <div className="field">
              <label htmlFor="chk-zip">Postal Code (Optional)</label>
              <input
                id="chk-zip"
                name="postal-code"
                type="text"
                autoComplete="postal-code"
                className="input"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="10013"
              />
            </div>
          </section>

          <fieldset style={{ border: 0, padding: 0, margin: '0 0 2.5rem 0' }}>
            <legend className="section-title" style={{ fontSize: '1.375rem', marginBottom: '1.25rem' }}>
              2. Delivery Method
            </legend>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1rem 1.25rem',
                  border: shippingMethod === 'standard' ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                  cursor: 'pointer',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input
                    type="radio"
                    name="delivery"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                  />
                  <span>
                    <strong style={{ display: 'block', fontWeight: 500, fontSize: '0.9375rem' }}>Standard Courier</strong>
                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>3–5 business days</span>
                  </span>
                </span>
                <span>{shippingFee === 0 ? 'Complimentary' : `$${shippingFee}`}</span>
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1rem 1.25rem',
                  border: shippingMethod === 'express' ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                  cursor: 'pointer',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input
                    type="radio"
                    name="delivery"
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                  />
                  <span>
                    <strong style={{ display: 'block', fontWeight: 500, fontSize: '0.9375rem' }}>Express Atelier Courier</strong>
                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>1–2 business days</span>
                  </span>
                </span>
                <span>$25</span>
              </label>
            </div>
          </fieldset>

          <section>
            <h2 className="section-title" style={{ fontSize: '1.375rem', marginBottom: '1.25rem' }}>
              3. Payment Details
            </h2>

            <div className="field">
              <label htmlFor="chk-card">Card Number</label>
              <input
                id="chk-card"
                name="cc-number"
                type="text"
                inputMode="numeric"
                required
                autoComplete="cc-number"
                className="input"
                placeholder="4242 •••• •••• 4242"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
              />
              <span className="error-msg">Please enter a card number.</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="field">
                <label htmlFor="chk-exp">Expiry (MM/YY)</label>
                <input
                  id="chk-exp"
                  name="cc-exp"
                  type="text"
                  inputMode="numeric"
                  required
                  autoComplete="cc-exp"
                  className="input"
                  placeholder="12/29"
                  value={cardExp}
                  onChange={(e) => setCardExp(e.target.value)}
                />
                <span className="error-msg">Required.</span>
              </div>

              <div className="field">
                <label htmlFor="chk-csc">Security Code</label>
                <input
                  id="chk-csc"
                  name="cc-csc"
                  type="text"
                  inputMode="numeric"
                  required
                  autoComplete="cc-csc"
                  className="input"
                  placeholder="842"
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                />
                <span className="error-msg">Required.</span>
              </div>
            </div>
          </section>
        </div>

        {/* Summary Sidebar */}
        <aside
          style={{
            padding: '2rem',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            position: 'sticky',
            top: 'calc(var(--header-height) + 2rem)',
          }}
        >
          <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>Order Summary</h2>

          <ul style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
            {cart.map((item) => (
              <li key={item.key} style={{ display: 'grid', gridTemplateColumns: '56px 1fr auto', gap: '0.875rem', alignItems: 'center' }}>
                <img src={item.image} alt={item.name} style={{ width: '56px', height: '74px', objectFit: 'cover' }} />
                <div>
                  <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>{item.name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {item.color} &middot; {item.size} &times; {item.quantity}
                  </p>
                </div>
                <span style={{ fontSize: '0.875rem' }}>${item.price * item.quantity}</span>
              </li>
            ))}
          </ul>

          <div style={{ display: 'grid', gap: '0.625rem', paddingBlock: '1.25rem', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.875rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
              <span>${subtotal}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                <span>Discount</span>
                <span>-${discount}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
              <span>{activeShipping === 0 ? 'Complimentary' : `$${activeShipping}`}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.125rem', fontWeight: 500, marginBlock: '1.25rem 1.75rem' }}>
            <span>Total</span>
            <span>${finalTotal}</span>
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary btn-full">
            <Lock size={14} aria-hidden="true" />
            Pay ${finalTotal}
          </button>
        </aside>
      </form>
    </div>
  );
}
