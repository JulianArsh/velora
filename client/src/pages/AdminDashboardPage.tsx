import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Package,
  CreditCard,
  Users,
  ShoppingBag,
  Plus,
  RefreshCw,
  ShieldAlert,
  Search,
  Trash2,
  LayoutDashboard,
  LogOut,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../lib/api';
import { EDITORIAL_EASE } from '../components/Motion';

type AdminTab = 'overview' | 'customers' | 'products' | 'orders' | 'payments' | 'audit';

interface AdminOverview {
  metrics: {
    revenue: number;
    ordersCount: number;
    customersCount: number;
    activeUsersCount: number;
    suspendedUsersCount: number;
    activeProductsCount: number;
    lowStockCount: number;
  };
  lowStockProducts: { id: string; name: string; stock: number; price: number }[];
  recentOrders: { id: string; email: string; status: string; total: number; date: string }[];
  recentAuditLogs: AuditLogEntry[];
}

interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  subcategory: string;
  price: number;
  stock: number;
  active: boolean;
  featured?: boolean;
  badge?: string;
}

interface AdminOrder {
  id: string;
  dbId: string;
  date: string;
  email: string;
  status: string;
  rawStatus: string;
  total: number;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isActive: boolean;
  tier: string;
  ordersCount: number;
  totalSpent: number;
  lastLoginAt: string | null;
  joinedAt: string;
}

interface AdminPayment {
  id: string;
  orderNumber: string;
  customerEmail: string;
  provider: string;
  status: string;
  amount: number;
  last4: string;
  transactionRef: string;
  createdAt: string;
}

interface AuditLogEntry {
  id: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export function AdminDashboardPage() {
  const { user, showToast, logout } = useStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<AdminUser[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'USER' | 'ADMIN'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [userPage, setUserPage] = useState(1);
  const pageSize = 8;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const confirmDialogRef = useRef<HTMLDialogElement>(null);

  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<'WOMEN' | 'MEN' | 'UNISEX' | 'KIDS'>('WOMEN');
  const [newSubcategory, setNewSubcategory] = useState('Outerwear');
  const [newPrice, setNewPrice] = useState('340');
  const [newStock, setNewStock] = useState('15');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    document.title = 'Admin Dashboard | VELORA';
  }, []);

  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog) return;
    if (confirmState && !dialog.open) dialog.showModal();
    else if (!confirmState && dialog.open) dialog.close();
  }, [confirmState]);

  const loadAdminData = useCallback(async () => {
    if (!user || user.role !== 'ADMIN') return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (userSearch.trim()) params.set('q', userSearch.trim());
      if (roleFilter !== 'all') params.set('role', roleFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const qs = params.toString() ? `?${params.toString()}` : '';

      const [ov, pr, or, cu, pa, al] = await Promise.all([
        apiRequest<AdminOverview>('/api/admin/overview'),
        apiRequest<{ products: AdminProduct[] }>('/api/admin/products'),
        apiRequest<{ orders: AdminOrder[] }>('/api/admin/orders'),
        apiRequest<{ customers: AdminUser[] }>(`/api/admin/customers${qs}`),
        apiRequest<{ payments: AdminPayment[] }>('/api/admin/payments'),
        apiRequest<{ logs: AuditLogEntry[] }>('/api/admin/audit-logs'),
      ]);
      setOverview(ov);
      setProducts(pr.products);
      setOrders(or.orders);
      setCustomers(cu.customers);
      setPayments(pa.payments);
      setAuditLogs(al.logs);
      setUserPage(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach admin API.');
    } finally {
      setLoading(false);
    }
  }, [user, userSearch, roleFilter, statusFilter]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const requestToggleUserStatus = (target: AdminUser) => {
    setConfirmState({
      title: target.isActive ? 'Suspend Account?' : 'Activate Account?',
      message: target.isActive
        ? `Suspending ${target.email} will immediately revoke their session and block sign-in.`
        : `Restoring ${target.email} will allow them to sign in again.`,
      confirmLabel: target.isActive ? 'Suspend Account' : 'Activate Account',
      onConfirm: async () => {
        await apiRequest(`/api/admin/users/${target.id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ isActive: !target.isActive }),
        });
        showToast(`${target.email} ${target.isActive ? 'suspended' : 'activated'}.`);
        loadAdminData();
      },
    });
  };

  const handleRoleChange = async (target: AdminUser, role: 'USER' | 'ADMIN') => {
    try {
      await apiRequest(`/api/admin/users/${target.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      showToast(`Updated ${target.email} to ${role}.`);
      loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Role update failed.');
    }
  };

  const requestDeleteUser = (target: AdminUser) => {
    setConfirmState({
      title: 'Delete User Account?',
      message: `This permanently deletes ${target.email} from the database. This action cannot be undone.`,
      confirmLabel: 'Delete User',
      onConfirm: async () => {
        await apiRequest(`/api/admin/users/${target.id}`, { method: 'DELETE' });
        showToast(`Deleted user ${target.email}.`);
        loadAdminData();
      },
    });
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          subcategory: newSubcategory,
          price: Number(newPrice),
          stock: Number(newStock),
          description: newDesc,
          image: newCategory === 'MEN' ? '/images/men-editorial.jpg' : newCategory === 'KIDS' ? '/images/kids-editorial.jpg' : '/images/women-editorial.jpg',
        }),
      });
      showToast(`Created ${newName}.`);
      setShowNewForm(false);
      setNewName('');
      setNewDesc('');
      loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create product.');
    }
  };

  const handleStockAdjust = async (productId: string, stock: number) => {
    try {
      await apiRequest(`/api/admin/products/${productId}`, {
        method: 'PATCH',
        body: JSON.stringify({ stock: Math.max(0, stock) }),
      });
      showToast('Inventory updated.');
      loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleToggleFeatured = async (p: AdminProduct) => {
    try {
      await apiRequest(`/api/admin/products/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ featured: !p.featured }),
      });
      showToast(`${p.name} ${p.featured ? 'removed from featured' : 'marked as featured'}.`);
      loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handlePriceAdjust = async (p: AdminProduct, price: number) => {
    if (Number.isNaN(price) || price <= 0) return;
    try {
      await apiRequest(`/api/admin/products/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ price }),
      });
      showToast(`Updated ${p.name} price to $${price}.`);
      loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Price update failed.');
    }
  };

  const requestArchiveProduct = (p: AdminProduct) => {
    setConfirmState({
      title: 'Archive Product?',
      message: `Archiving ${p.name} hides it from the storefront catalogue while preserving order history.`,
      confirmLabel: 'Archive Product',
      onConfirm: async () => {
        await apiRequest(`/api/admin/products/${p.id}`, { method: 'DELETE' });
        showToast(`Archived ${p.name}.`);
        loadAdminData();
      },
    });
  };
  const handleOrderStatus = async (dbId: string, status: string) => {
    try {
      await apiRequest(`/api/admin/orders/${dbId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast('Order status updated.');
      loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleRefund = async (paymentId: string) => {
    try {
      await apiRequest(`/api/admin/payments/${paymentId}/refund`, { method: 'PATCH' });
      showToast('Payment marked as refunded.');
      loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Refund failed.');
    }
  };

  const totalUserPages = Math.max(1, Math.ceil(customers.length / pageSize));
  const pagedCustomers = customers.slice((userPage - 1) * pageSize, userPage * pageSize);

  const maxOrderTotal = Math.max(1, ...orders.slice(0, 6).map((o) => o.total));

  return (
    <div className="container page-section">
      {/* Top Bar */}
      <div
        className="flex flex-wrap items-end justify-between gap-4 p-6 mb-8"
        style={{
          border: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-secondary)',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div>
          <p className="eyebrow mb-1">House Operations &middot; {user?.email}</p>
          <h1 className="page-title">Admin Dashboard</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={loadAdminData} className="btn btn-secondary btn-sm">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
            Refresh
          </button>
          <button type="button" onClick={() => void logout()} className="btn btn-secondary btn-sm">
            <LogOut size={14} aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 mb-6" style={{ border: '1px solid var(--danger)', backgroundColor: 'var(--danger-bg)', color: 'var(--danger)' }}>
          {error}
        </div>
      )}

      {/* Sidebar + Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 p-3" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
          <nav aria-label="Admin Navigation" className="grid gap-1">
            {(
              [
                { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'customers', label: `Users & Roles (${customers.length})`, icon: Users },
                { id: 'products', label: `Products (${products.length})`, icon: Package },
                { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
                { id: 'payments', label: `Payments (${payments.length})`, icon: CreditCard },
                { id: 'audit', label: `Audit Logs (${auditLogs.length})`, icon: ShieldAlert },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className="flex items-center gap-3 w-full text-left px-4 py-3 text-sm transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  <Icon size={16} aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <motion.div
          key={tab}
          className="lg:col-span-9"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
        >
          {/* Overview Tab */}
          {tab === 'overview' && overview && (
            <div className="grid gap-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue', value: `$${overview.metrics.revenue.toLocaleString()}` },
                  { label: 'Total Orders', value: overview.metrics.ordersCount },
                  { label: 'Active / Suspended', value: `${overview.metrics.activeUsersCount} / ${overview.metrics.suspendedUsersCount}` },
                  { label: 'Low-Stock Alerts', value: overview.metrics.lowStockCount },
                ].map((kpi) => (
                  <div key={kpi.label} className="p-6" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)', boxShadow: 'var(--shadow-subtle)' }}>
                    <p className="eyebrow mb-2">{kpi.label}</p>
                    <p className="font-serif text-3xl">{kpi.value}</p>
                  </div>
                ))}
              </div>

              {/* Order Value Chart */}
              <div className="p-6" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
                <h2 className="section-title mb-4">Recent Order Value Distribution</h2>
                <div className="grid gap-3">
                  {orders.slice(0, 6).map((o) => {
                    const pct = Math.max(8, Math.round((o.total / maxOrderTotal) * 100));
                    return (
                      <div key={o.id} className="grid grid-cols-12 items-center gap-3 text-xs">
                        <span className="col-span-4 sm:col-span-3 font-medium truncate">{o.id}</span>
                        <div className="col-span-6 sm:col-span-7 h-3" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                          <div style={{ width: `${pct}%`, height: '100%', backgroundColor: 'var(--accent)', transition: 'width 500ms ease' }} />
                        </div>
                        <span className="col-span-2 text-right font-medium">${o.total}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="p-6" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
                  <h2 className="section-title mb-4">Recent Orders</h2>
                  <div className="grid gap-3">
                    {overview.recentOrders.map((o) => (
                      <div key={o.id} className="flex justify-between items-center py-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <div>
                          <p className="font-medium text-sm">{o.id}</p>
                          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{o.email}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">${o.total}</p>
                          <p className="eyebrow">{o.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-6" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
                  <h2 className="section-title mb-4">Low-Stock Pieces (&le; 8 units)</h2>
                  {overview.lowStockProducts.length === 0 ? (
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>All garments are well stocked.</p>
                  ) : (
                    <div className="grid gap-3">
                      {overview.lowStockProducts.map((p) => (
                        <div key={p.id} className="flex justify-between items-center py-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          <span className="text-sm">{p.name}</span>
                          <span className="text-sm font-medium" style={{ color: 'var(--danger)' }}>{p.stock} left</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Users & Roles Tab */}
          {tab === 'customers' && (
            <div className="p-6" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <h2 className="section-title">User Management ({customers.length})</h2>
                <div className="flex flex-wrap gap-2 items-center">
                  <div className="relative">
                    <Search size={15} aria-hidden="true" style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="search"
                      aria-label="Search users by name or email"
                      className="input"
                      placeholder="Search users..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      style={{ paddingLeft: '2.5rem', minHeight: '38px', width: '200px' }}
                    />
                  </div>
                  <select
                    aria-label="Filter by role"
                    className="select"
                    style={{ width: 'auto', minHeight: '38px', paddingBlock: '0.25rem' }}
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
                  >
                    <option value="all">All Roles</option>
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                  <select
                    aria-label="Filter by status"
                    className="select"
                    style={{ width: 'auto', minHeight: '38px', paddingBlock: '0.25rem' }}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm" style={{ borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      <th className="py-3 pr-4">User</th>
                      <th className="py-3 pr-4">Role</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 pr-4">Orders / Spend</th>
                      <th className="py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedCustomers.map((c) => {
                      const isSelf = c.id === user?.id;
                      return (
                        <tr key={c.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          <td className="py-3 pr-4">
                            <p className="font-medium">{c.name}</p>
                            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{c.email}</p>
                          </td>
                          <td className="py-3 pr-4">
                            <select
                              aria-label={`Role for ${c.email}`}
                              disabled={isSelf}
                              className="select"
                              style={{ width: 'auto', minHeight: '34px', paddingBlock: '0.25rem' }}
                              value={c.role}
                              onChange={(e) => handleRoleChange(c, e.target.value as 'USER' | 'ADMIN')}
                            >
                              <option value="USER">USER</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>
                          <td className="py-3 pr-4">
                            <span
                              className="eyebrow px-2 py-1"
                              style={{
                                backgroundColor: c.isActive ? 'var(--success-bg)' : 'var(--danger-bg)',
                                color: c.isActive ? 'var(--success)' : 'var(--danger)',
                              }}
                            >
                              {c.isActive ? 'Active' : 'Suspended'}
                            </span>
                          </td>
                          <td className="py-3 pr-4">{c.ordersCount} / ${c.totalSpent}</td>
                          <td className="py-3 flex gap-2">
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => requestToggleUserStatus(c)}
                              className="btn btn-secondary btn-sm"
                              style={{ minHeight: '32px', padding: '0.25rem 0.625rem' }}
                            >
                              {c.isActive ? 'Suspend' : 'Activate'}
                            </button>
                            {!isSelf && (
                              <button
                                type="button"
                                aria-label={`Delete ${c.email}`}
                                onClick={() => requestDeleteUser(c)}
                                className="btn btn-secondary btn-sm"
                                style={{ minHeight: '32px', padding: '0.25rem 0.625rem', color: 'var(--danger)' }}
                              >
                                <Trash2 size={14} aria-hidden="true" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalUserPages > 1 && (
                <div className="flex justify-between items-center mt-4 text-xs">
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Page {userPage} of {totalUserPages}
                  </span>
                  <div className="flex gap-2">
                    <button type="button" disabled={userPage <= 1} onClick={() => setUserPage((p) => p - 1)} className="btn btn-secondary btn-sm" style={{ minHeight: '32px' }}>
                      Previous
                    </button>
                    <button type="button" disabled={userPage >= totalUserPages} onClick={() => setUserPage((p) => p + 1)} className="btn btn-secondary btn-sm" style={{ minHeight: '32px' }}>
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Products & Inventory Tab */}
          {tab === 'products' && (
            <div className="p-6" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="section-title">Catalogue &amp; Inventory ({products.length})</h2>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowNewForm((v) => !v)}>
                  <Plus size={14} aria-hidden="true" /> Add Product
                </button>
              </div>

              {showNewForm && (
                <form onSubmit={handleCreateProduct} className="p-6 mb-8 grid grid-cols-1 md:grid-cols-2 gap-4" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}>
                  <div className="field">
                    <label htmlFor="np-name">Product Name</label>
                    <input id="np-name" className="input" required value={newName} onChange={(e) => setNewName(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="np-cat">Department</label>
                    <select id="np-cat" className="select" value={newCategory} onChange={(e) => setNewCategory(e.target.value as 'WOMEN' | 'MEN' | 'UNISEX' | 'KIDS')}>
                      <option value="WOMEN">Women</option>
                      <option value="MEN">Men</option>
                      <option value="UNISEX">Unisex</option>
                      <option value="KIDS">Kids</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="np-sub">Subcategory</label>
                    <input id="np-sub" className="input" required value={newSubcategory} onChange={(e) => setNewSubcategory(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="field">
                      <label htmlFor="np-price">Price ($)</label>
                      <input id="np-price" type="number" className="input" required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="np-stock">Initial Stock</label>
                      <input id="np-stock" type="number" className="input" required value={newStock} onChange={(e) => setNewStock(e.target.value)} />
                    </div>
                  </div>
                  <div className="field md:col-span-2">
                    <label htmlFor="np-desc">Editorial Description</label>
                    <textarea id="np-desc" className="textarea" required value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                  </div>
                  <div className="md:col-span-2 flex gap-3">
                    <button type="submit" className="btn btn-primary btn-sm">Save Product</button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowNewForm(false)}>Cancel</button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm" style={{ borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      <th className="py-3 pr-4">Piece</th>
                      <th className="py-3 pr-4">Department</th>
                      <th className="py-3 pr-4">Price</th>
                      <th className="py-3 pr-4">Stock</th>
                      <th className="py-3 pr-4">Featured</th>
                      <th className="py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} style={{ borderBottom: '1px solid var(--border-subtle)', opacity: p.active ? 1 : 0.5 }}>
                        <td className="py-3 pr-4 font-medium">{p.name}</td>
                        <td className="py-3 pr-4 uppercase text-xs">{p.category} / {p.subcategory}</td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-1">
                            <span>${p.price}</span>
                            <button
                              type="button"
                              aria-label={`Increase price of ${p.name}`}
                              className="btn btn-secondary btn-sm"
                              style={{ minHeight: '26px', padding: '0 0.4rem', fontSize: '0.6875rem' }}
                              onClick={() => handlePriceAdjust(p, p.price + 10)}
                            >
                              +$10
                            </button>
                          </div>
                        </td>
                        <td className="py-3 pr-4">{p.stock}</td>
                        <td className="py-3 pr-4">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(p)}
                            className={p.featured ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                            style={{ minHeight: '28px', padding: '0.2rem 0.6rem' }}
                          >
                            {p.featured ? 'Featured' : 'Standard'}
                          </button>
                        </td>
                        <td className="py-3 flex gap-2">
                          <button type="button" className="btn btn-secondary btn-sm" style={{ minHeight: '30px', padding: '0.25rem 0.55rem' }} onClick={() => handleStockAdjust(p.id, p.stock + 5)}>+5</button>
                          <button type="button" className="btn btn-secondary btn-sm" style={{ minHeight: '30px', padding: '0.25rem 0.55rem' }} onClick={() => handleStockAdjust(p.id, p.stock - 1)}>-1</button>
                          {p.active && (
                            <button
                              type="button"
                              aria-label={`Archive ${p.name}`}
                              className="btn btn-secondary btn-sm"
                              style={{ minHeight: '30px', padding: '0.25rem 0.55rem', color: 'var(--danger)' }}
                              onClick={() => requestArchiveProduct(p)}
                            >
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {tab === 'orders' && (
            <div className="p-6 overflow-x-auto" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <h2 className="section-title mb-6">Order Fulfillment ({orders.length})</h2>
              <table className="w-full text-left text-sm" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                    <th className="py-3 pr-4">Order</th>
                    <th className="py-3 pr-4">Client</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Total</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td className="py-3 pr-4 font-medium">{o.id}</td>
                      <td className="py-3 pr-4">{o.email}</td>
                      <td className="py-3 pr-4">{o.date}</td>
                      <td className="py-3 pr-4">${o.total}</td>
                      <td className="py-3">
                        <select
                          aria-label={`Status for order ${o.id}`}
                          className="select"
                          style={{ width: 'auto', minHeight: '36px', paddingBlock: '0.25rem' }}
                          value={o.rawStatus}
                          onChange={(e) => handleOrderStatus(o.dbId, e.target.value)}
                        >
                          <option value="CONFIRMED">Confirmed</option>
                          <option value="ATELIER_PREPARING">Atelier Preparing</option>
                          <option value="IN_TRANSIT">In Transit</option>
                          <option value="DELIVERED">Delivered</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Payments Tab */}
          {tab === 'payments' && (
            <div className="p-6 overflow-x-auto" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <h2 className="section-title mb-6">Payments &amp; Ledger ({payments.length})</h2>
              <table className="w-full text-left text-sm" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                    <th className="py-3 pr-4">Reference</th>
                    <th className="py-3 pr-4">Order</th>
                    <th className="py-3 pr-4">Method</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((pay) => (
                    <tr key={pay.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td className="py-3 pr-4 font-mono text-xs">{pay.transactionRef}</td>
                      <td className="py-3 pr-4">{pay.orderNumber}</td>
                      <td className="py-3 pr-4">Card &bull;&bull;&bull;&bull; {pay.last4}</td>
                      <td className="py-3 pr-4">${pay.amount}</td>
                      <td className="py-3 pr-4 uppercase text-xs">{pay.status}</td>
                      <td className="py-3">
                        {pay.status === 'PAID' && (
                          <button type="button" className="btn btn-secondary btn-sm" style={{ minHeight: '32px' }} onClick={() => handleRefund(pay.id)}>
                            Issue Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Audit Logs Tab */}
          {tab === 'audit' && (
            <div className="p-6 overflow-x-auto" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <h2 className="section-title mb-6">Administrative Audit Logs ({auditLogs.length})</h2>
              {auditLogs.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No administrative actions recorded yet.</p>
              ) : (
                <table className="w-full text-left text-sm" style={{ borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      <th className="py-3 pr-4">Timestamp</th>
                      <th className="py-3 pr-4">Administrator</th>
                      <th className="py-3 pr-4">Action</th>
                      <th className="py-3">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td className="py-3 pr-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3 pr-4">{log.actorEmail}</td>
                        <td className="py-3 pr-4 eyebrow">{log.action}</td>
                        <td className="py-3">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Confirmation Dialog */}
      <dialog ref={confirmDialogRef} className="velora-dialog" aria-labelledby="confirm-action-title" onClose={() => setConfirmState(null)}>
        {confirmState && (
          <div className="p-6 sm:p-8">
            <div className="flex justify-between items-center mb-4">
              <h1 id="confirm-action-title" className="font-serif text-2xl">{confirmState.title}</h1>
              <button type="button" className="icon-btn" onClick={() => setConfirmState(null)} aria-label="Close dialog">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>{confirmState.message}</p>
            <div className="flex justify-end gap-3">
              <button type="button" autoFocus className="btn btn-secondary btn-sm" onClick={() => setConfirmState(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={async () => {
                  const fn = confirmState.onConfirm;
                  setConfirmState(null);
                  await fn();
                }}
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
