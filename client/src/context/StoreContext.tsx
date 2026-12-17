import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { Product } from '../data/products';
import { CollectionInfo, DemoOrder } from '../data/siteData';
import { apiRequest } from '../lib/api';

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  quantity: number;
}

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isActive?: boolean;
  tier: string;
  savedAddress: string;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  user: UserProfile | null;
  authLoading: boolean;
  products: Product[];
  collections: CollectionInfo[];
  catalogLoading: boolean;
  refreshCatalog: () => Promise<void>;
  orders: DemoOrder[];
  promoCode: string;
  isCartDrawerOpen: boolean;
  toastMessage: string | null;

  cartCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;

  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  updateCartQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };

  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  login: (email: string, password: string) => Promise<UserProfile>;
  register: (name: string, email: string, password: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<UserProfile, 'name' | 'savedAddress'>>) => Promise<void>;

  placeOrder: (details: {
    email: string;
    shippingAddress: string;
    shippingMethod: 'standard' | 'express';
    cardLast4?: string;
  }) => Promise<DemoOrder>;

  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => safeRead('velora_cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => safeRead('velora_wishlist', ['vlr-001', 'vlr-005']));
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<CollectionInfo[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [orders, setOrders] = useState<DemoOrder[]>(() => safeRead('velora_orders', []));
  const [promoCode, setPromoCode] = useState<string>(() => safeRead('velora_promo', ''));
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => safeWrite('velora_cart', cart), [cart]);
  useEffect(() => safeWrite('velora_wishlist', wishlist), [wishlist]);
  useEffect(() => safeWrite('velora_orders', orders), [orders]);
  useEffect(() => safeWrite('velora_promo', promoCode), [promoCode]);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [prodRes, colRes] = await Promise.all([
        apiRequest<{ products: Product[] }>('/api/products'),
        apiRequest<{ collections: CollectionInfo[] }>('/api/collections'),
      ]);
      setProducts(prodRes.products);
      setCollections(colRes.collections);
    } catch {
      // ignore if unauthenticated
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  // Hydrate authenticated session & live catalog from PostgreSQL
  useEffect(() => {
    let active = true;
    apiRequest<{ user: UserProfile }>('/api/auth/me')
      .then((res) => {
        if (!active) return;
        setUser(res.user);
        return Promise.all([
          apiRequest<{ orders: DemoOrder[] }>('/api/orders/mine').catch(() => null),
          apiRequest<{ productIds: string[] }>('/api/wishlist').catch(() => null),
          refreshCatalog(),
        ]);
      })
      .then((results) => {
        if (!active || !results) return;
        const [ordRes, wishRes] = results;
        if (ordRes?.orders) setOrders(ordRes.orders);
        if (wishRes?.productIds) setWishlist(wishRes.productIds);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshCatalog]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const openCartDrawer = useCallback(() => setIsCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);

  const addToCart = useCallback(
    (product: Product, size: string, color: string, quantity = 1) => {
      const colorObj = product.colors.find((c) => c.name === color) ?? product.colors[0];
      const image = colorObj?.image ?? product.images[0];
      const key = `${product.id}__${size}__${color}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + quantity } : i));
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image,
            size,
            color,
            quantity,
          },
        ];
      });
      setIsCartDrawerOpen(true);
      showToast(`Added ${product.name} to your bag.`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCart((prev) => prev.map((i) => (i.key === key ? { ...i, quantity } : i)));
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode('');
  }, []);

  const applyPromoCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) {
        setPromoCode('');
        return { ok: true, message: 'Promo code cleared.' };
      }
      if (normalized === 'VELORA10' || normalized === 'ATELIER15') {
        setPromoCode(normalized);
        showToast(`Code ${normalized} applied.`);
        return {
          ok: true,
          message: normalized === 'ATELIER15' ? '15% Atelier privilege applied.' : '10% welcome privilege applied.',
        };
      }
      return { ok: false, message: 'Invalid code. Try VELORA10 for 10% off.' };
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from Wishlist.' : 'Saved to Wishlist.');
        if (user) {
          apiRequest(`/api/wishlist/${productId}`, { method: exists ? 'DELETE' : 'POST' }).catch(() => {});
        }
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast, user]
  );

  const isInWishlist = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiRequest<{ user: UserProfile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setUser(res.user);
      apiRequest<{ orders: DemoOrder[] }>('/api/orders/mine')
        .then((o) => setOrders(o.orders))
        .catch(() => {});
      apiRequest<{ productIds: string[] }>('/api/wishlist')
        .then((w) => setWishlist(w.productIds))
        .catch(() => {});
      void refreshCatalog();
      showToast(`Welcome back, ${res.user.name}.`);
      return res.user;
    },
    [showToast, refreshCatalog]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await apiRequest<{ user: UserProfile }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      setUser(res.user);
      void refreshCatalog();
      showToast(`Welcome to VELORA, ${res.user.name}.`);
      return res.user;
    },
    [showToast, refreshCatalog]
  );

  const logout = useCallback(async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setOrders([]);
    showToast('You have signed out.');
  }, [showToast]);

  const updateProfile = useCallback(
    async (updates: Partial<Pick<UserProfile, 'name' | 'savedAddress'>>) => {
      const res = await apiRequest<{ user: UserProfile }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setUser(res.user);
      showToast('Profile preferences updated.');
    },
    [showToast]
  );

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.quantity, 0), [cart]);
  const discount = useMemo(() => {
    if (promoCode === 'ATELIER15') return Math.round(subtotal * 0.15);
    if (promoCode === 'VELORA10') return Math.round(subtotal * 0.1);
    return 0;
  }, [subtotal, promoCode]);
  const shippingFee = useMemo(() => (subtotal === 0 || subtotal - discount >= 250 ? 0 : 18), [subtotal, discount]);
  const total = useMemo(() => Math.max(0, subtotal - discount + shippingFee), [subtotal, discount, shippingFee]);

  const placeOrder = useCallback(
    async (details: { email: string; shippingAddress: string; shippingMethod: 'standard' | 'express'; cardLast4?: string }) => {
      const res = await apiRequest<{ order: DemoOrder }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          email: details.email,
          shippingAddress: details.shippingAddress,
          shippingMethod: details.shippingMethod,
          promoCode: promoCode || undefined,
          cardLast4: details.cardLast4 || '4242',
          items: cart.map((i) => ({
            productId: i.productId,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        }),
      });
      setOrders((prev) => [res.order, ...prev]);
      clearCart();
      return res.order;
    },
    [cart, promoCode, clearCart]
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        user,
        authLoading,
        products,
        collections,
        catalogLoading,
        refreshCatalog,
        orders,
        promoCode,
        isCartDrawerOpen,
        toastMessage,
        cartCount,
        subtotal,
        discount,
        shippingFee,
        total,
        openCartDrawer,
        closeCartDrawer,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        applyPromoCode,
        toggleWishlist,
        isInWishlist,
        login,
        register,
        logout,
        updateProfile,
        placeOrder,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
