import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Package,
  Shield,
  Sliders,
  Sparkles,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../lib/api';
import { EDITORIAL_EASE } from '../components/Motion';

type UserTab = 'overview' | 'orders' | 'profile' | 'security';

export function AccountPage() {
  const { user, orders, wishlist, logout, updateProfile, showToast } = useStore();
  const { storedTheme, setThemePreference } = useTheme();
  const navigate = useNavigate();

  const [tab, setTab] = useState<UserTab>('overview');
  const [name, setName] = useState(user?.name ?? '');
  const [address, setAddress] = useState(user?.savedAddress ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    document.title = 'User Dashboard | VELORA';
  }, []);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAddress(user.savedAddress ?? '');
    }
  }, [user]);

  if (!user) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({ name, savedAddress: address });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update profile.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/auth/password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated successfully.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Password update failed.');
    }
  };

  return (
    <div className="container page-section">
      {/* Header Banner */}
      <div
        className="flex flex-wrap justify-between items-end gap-4 p-6 sm:p-8 mb-8"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div>
          <p className="eyebrow mb-2">
            {user.tier} &middot; {user.role}
          </p>
          <h1 className="page-title">Welcome, {user.name}</h1>
          <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>{user.email}</p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {user.role === 'ADMIN' && (
            <Link to="/admin" className="btn btn-primary btn-sm">
              <Shield size={14} aria-hidden="true" /> Admin Dashboard
            </Link>
          )}
          <Link to="/collections" className="btn btn-secondary btn-sm">
            <Sparkles size={14} aria-hidden="true" /> View Collection
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
          >
            <LogOut size={14} aria-hidden="true" /> Sign Out
          </button>
        </div>
      </div>

      {/* Dashboard Shell: Sidebar + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 p-3" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
          <nav aria-label="User Dashboard Navigation" className="grid gap-1">
            {(
              [
                { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
                { id: 'profile', label: 'Profile & Delivery', icon: User },
                { id: 'security', label: 'Security & Theme', icon: Sliders },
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
          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
        >
          {tab === 'overview' && (
            <div className="grid gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-6" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)', boxShadow: 'var(--shadow-subtle)' }}>
                  <p className="eyebrow mb-2">Total Orders</p>
                  <p className="font-serif text-3xl">{orders.length}</p>
                </div>
                <div className="p-6" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)', boxShadow: 'var(--shadow-subtle)' }}>
                  <p className="eyebrow mb-2">Saved Wishlist</p>
                  <Link to="/wishlist" className="font-serif text-3xl inline-flex items-center gap-2 hover:opacity-70">
                    {wishlist.length} <Heart size={18} aria-hidden="true" />
                  </Link>
                </div>
                <div className="p-6" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)', boxShadow: 'var(--shadow-subtle)' }}>
                  <p className="eyebrow mb-2">Membership</p>
                  <p className="font-serif text-2xl">{user.tier}</p>
                </div>
              </div>

              <div className="p-6" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="section-title">Explore VELORA</h2>
                  <Link to="/shop" className="btn btn-secondary btn-sm">Shop All</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { title: 'Women', to: '/women', img: '/images/women-editorial.jpg' },
                    { title: 'Men', to: '/men', img: '/images/men-editorial.jpg' },
                    { title: 'Kids', to: '/kids', img: '/images/kids-editorial.jpg' },
                  ].map((c) => (
                    <Link key={c.to} to={c.to} className="group relative aspect-[4/3] overflow-hidden block">
                      <img src={c.img} alt={c.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 40%, rgba(13,13,12,0.72) 100%)' }} aria-hidden="true" />
                      <span className="absolute bottom-3 left-4 font-serif text-xl" style={{ color: '#FAF8F5' }}>{c.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="grid gap-4">
              <h2 className="section-title mb-2">Order History ({orders.length})</h2>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-6 flex flex-wrap justify-between items-center gap-4"
                  style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <strong>{ord.id}</strong>
                      <span className="eyebrow px-2 py-0.5" style={{ backgroundColor: 'var(--bg-secondary)' }}>{ord.status}</span>
                    </div>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {ord.date} &middot; {ord.items.length} {ord.items.length === 1 ? 'piece' : 'pieces'} &middot; ${ord.total}
                    </p>
                  </div>
                  <Link to={`/track-order?id=${ord.id}`} className="btn btn-secondary btn-sm">
                    Track Order
                  </Link>
                </div>
              ))}
            </div>
          )}

          {tab === 'profile' && (
            <div className="p-6 sm:p-8" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <h2 className="section-title mb-6">Profile &amp; Delivery</h2>
              <form onSubmit={handleSaveProfile} style={{ maxWidth: '520px' }}>
                <div className="field">
                  <label htmlFor="acc-name">Full Name</label>
                  <input
                    id="acc-name"
                    type="text"
                    required
                    minLength={2}
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="acc-address">Primary Shipping Address</label>
                  <textarea
                    id="acc-address"
                    className="textarea"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your default delivery address"
                    style={{ minHeight: '96px' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">Save Profile</button>
              </form>
            </div>
          )}

          {tab === 'security' && (
            <div className="grid gap-6">
              <div className="p-6 sm:p-8" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
                <h2 className="section-title mb-6">Password &amp; Security</h2>
                <form onSubmit={handleChangePassword} style={{ maxWidth: '460px' }}>
                  <div className="field">
                    <label htmlFor="acc-cur-pwd">Current Password</label>
                    <input
                      id="acc-cur-pwd"
                      type="password"
                      required
                      className="input"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="acc-new-pwd">New Password</label>
                    <input
                      id="acc-new-pwd"
                      type="password"
                      required
                      minLength={8}
                      className="input"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm">Update Password</button>
                </form>
              </div>

              <div className="p-6 sm:p-8" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
                <h2 className="section-title mb-4">Appearance</h2>
                <div className="flex gap-2 flex-wrap">
                  {(['system', 'light', 'dark'] as const).map((pref) => {
                    const active = (storedTheme ?? 'system') === pref;
                    return (
                      <button
                        key={pref}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setThemePreference(pref)}
                        className={active ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                      >
                        {pref === 'system' ? 'System Default' : pref === 'light' ? 'Light' : 'Dark'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
