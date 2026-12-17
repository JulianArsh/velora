import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CartDrawer() {
  const {
    cart,
    subtotal,
    shippingFee,
    isCartDrawerOpen,
    closeCartDrawer,
    updateCartQuantity,
    removeFromCart,
  } = useStore();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isCartDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isCartDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [isCartDrawerOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => closeCartDrawer();
    dialog.addEventListener('close', onClose);

    let cleanupBackdrop: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupBackdrop = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', onClose);
      cleanupBackdrop?.();
    };
  }, [closeCartDrawer]);

  const goTo = (path: string) => {
    closeCartDrawer();
    navigate(path);
  };

  return (
    <dialog
      ref={dialogRef}
      className="cart-drawer"
      aria-labelledby="cart-drawer-title"
      closedby="any"
    >
      <div className="drawer-header">
        <h1 id="cart-drawer-title" className="font-serif" style={{ fontSize: '1.375rem' }}>
          Shopping Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
        </h1>
        <button type="button" className="icon-btn" onClick={closeCartDrawer} aria-label="Close shopping bag">
          <X size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div className="drawer-body">
        {cart.length === 0 ? (
          <div style={{ paddingBlock: '3rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Your shopping bag is currently empty.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => goTo('/shop')}>
              Explore Collection
            </button>
          </div>
        ) : (
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {cart.map((item) => (
              <li
                key={item.key}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '84px 1fr',
                  gap: '1rem',
                  paddingBottom: '1.25rem',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <Link to={`/product/${item.slug}`} onClick={closeCartDrawer}>
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: '84px', height: '112px', objectFit: 'cover', backgroundColor: 'var(--bg-secondary)' }}
                  />
                </Link>

                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div>
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeCartDrawer}
                        style={{ fontSize: '0.875rem', fontWeight: 500 }}
                      >
                        {item.name}
                      </Link>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {item.color} &middot; Size {item.size}
                      </p>
                    </div>
                    <p style={{ fontSize: '0.875rem' }}>${item.price * item.quantity}</p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.75rem' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                        style={{ width: '32px', height: '32px', display: 'grid', placeItems: 'center' }}
                      >
                        <Minus size={13} aria-hidden="true" />
                      </button>
                      <span style={{ minWidth: '28px', textAlign: 'center', fontSize: '0.8125rem' }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                        style={{ width: '32px', height: '32px', display: 'grid', placeItems: 'center' }}
                      >
                        <Plus size={13} aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remove ${item.name}`}
                      style={{ minHeight: '32px' }}
                    >
                      <Trash2 size={15} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {cart.length > 0 && (
        <div className="drawer-footer">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem', fontSize: '0.875rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
            <span>${subtotal}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>Shipping</span>
            <span>{shippingFee === 0 ? 'Complimentary' : `$${shippingFee}`}</span>
          </div>
          <div style={{ display: 'grid', gap: '0.625rem' }}>
            <button type="button" className="btn btn-primary btn-full" onClick={() => goTo('/checkout')}>
              Proceed to Checkout
            </button>
            <button type="button" className="btn btn-secondary btn-full" onClick={() => goTo('/cart')}>
              View Full Bag
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
