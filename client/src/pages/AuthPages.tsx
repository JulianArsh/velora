import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../lib/api';
import { EDITORIAL_EASE } from '../components/Motion';

function AuthSplitShell({
  eyebrow,
  title,
  subtitle,
  image = '/images/women-editorial.jpg',
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  image?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container page-section">
      <div
        className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden"
        style={{
          border: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-elevated)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="hidden lg:block lg:col-span-5 relative min-h-[560px]" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <motion.img
            src={image}
            alt="VELORA editorial campaign"
            initial={{ scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.1, ease: EDITORIAL_EASE }}
            className="w-full h-full object-cover"
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(13,13,12,0.12) 0%, rgba(13,13,12,0.72) 100%)',
            }}
            aria-hidden="true"
          />
          <div style={{ position: 'absolute', left: '2rem', right: '2rem', bottom: '2rem', color: '#FAF8F5' }}>
            <p className="eyebrow" style={{ color: 'rgba(250,248,245,0.78)', marginBottom: '0.5rem' }}>House of VELORA</p>
            <p className="font-serif text-2xl leading-snug">
              &ldquo;Simplicity is the keynote of all true elegance.&rdquo;
            </p>
          </div>
        </div>

        <motion.div
          className="lg:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-center"
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
        >
          <div style={{ maxWidth: '440px', width: '100%', marginInline: 'auto' }}>
            <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>{eyebrow}</p>
            <h1 className="page-title" style={{ marginBottom: '0.75rem' }}>{title}</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.9375rem' }}>
              {subtitle}
            </p>
            {children}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { user, authLoading, login } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign In | VELORA';
  }, []);

  if (!authLoading && user) {
    const defaultTarget = user.role === 'ADMIN' ? '/admin' : '/';
    const target = from && (user.role === 'ADMIN' || !from.startsWith('/admin')) ? from : defaultTarget;
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const signedIn = await login(email, password);
      const defaultTarget = signedIn.role === 'ADMIN' ? '/admin' : '/';
      const target = from && (signedIn.role === 'ADMIN' || !from.startsWith('/admin')) ? from : defaultTarget;
      navigate(target, { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell
      eyebrow="Client Access"
      title="Sign In"
      subtitle="Access your VELORA Atelier dashboard, saved pieces, and order history."
      image="/images/women-editorial.jpg"
    >
      {errorMsg && (
        <div role="alert" style={{ padding: '0.75rem 1rem', marginBottom: '1.25rem', border: '1px solid var(--danger)', backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', fontSize: '0.875rem' }}>
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            name="email"
            type="email"
            required
            autoComplete="username"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <span className="error-msg">Enter an email address in the format you@example.com.</span>
        </div>

        <div className="field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label htmlFor="login-password">Password</label>
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              aria-pressed={showPwd}
              aria-label={showPwd ? 'Hide password' : 'Show password'}
              style={{ fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)' }}
            >
              {showPwd ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
              {showPwd ? 'Hide' : 'Show'}
            </button>
          </div>
          <input
            id="login-password"
            name="password"
            type={showPwd ? 'text' : 'password'}
            required
            minLength={6}
            autoComplete="current-password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span className="error-msg">Password must be at least 6 characters.</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem' }}>
          <Link to="/forgot-password" style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', textDecoration: 'underline' }}>
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={submitting} className="btn btn-primary btn-full" style={{ marginBottom: '1.25rem' }}>
          {submitting ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        New to VELORA?{' '}
        <Link to="/register" style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>
          Create an account
        </Link>
      </p>
    </AuthSplitShell>
  );
}

export function RegisterPage() {
  const { user, authLoading, register } = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Create Account | VELORA';
  }, []);

  if (!authLoading && user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/account'} replace />;
  }

  const pwdChecks = [
    { label: 'At least 8 characters', ok: password.length >= 8 },
    { label: 'Includes a letter', ok: /[A-Za-z]/.test(password) },
    { label: 'Includes a number', ok: /\d/.test(password) },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/account', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell
      eyebrow="Atelier Membership"
      title="Create Account"
      subtitle="Join VELORA for private seasonal previews, seamless checkout, and order tracking."
      image="/images/men-editorial.jpg"
    >
      {errorMsg && (
        <div role="alert" style={{ padding: '0.75rem 1rem', marginBottom: '1.25rem', border: '1px solid var(--danger)', backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', fontSize: '0.875rem' }}>
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="reg-name">Full Name</label>
          <input
            id="reg-name"
            name="name"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Elena Vance"
          />
          <span className="error-msg">Please enter your full name (at least 2 characters).</span>
        </div>

        <div className="field">
          <label htmlFor="reg-email">Email Address</label>
          <input
            id="reg-email"
            name="email"
            type="email"
            required
            autoComplete="username"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <span className="error-msg">Enter an email address in the format you@example.com.</span>
        </div>

        <div className="field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label htmlFor="reg-password">Password</label>
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              aria-pressed={showPwd}
              aria-label={showPwd ? 'Hide password' : 'Show password'}
              style={{ fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)' }}
            >
              {showPwd ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
              {showPwd ? 'Hide' : 'Show'}
            </button>
          </div>
          <div id="reg-pwd-hint" className="flex flex-wrap gap-x-4 gap-y-1 my-1">
            {pwdChecks.map((c) => (
              <span
                key={c.label}
                className="inline-flex items-center gap-1 text-xs"
                style={{ color: c.ok ? 'var(--success)' : 'var(--text-muted)' }}
              >
                <Check size={12} aria-hidden="true" /> {c.label}
              </span>
            ))}
          </div>
          <input
            id="reg-password"
            name="new-password"
            type={showPwd ? 'text' : 'password'}
            required
            minLength={8}
            pattern="(?=.*[A-Za-z])(?=.*\d).{8,}"
            autoComplete="new-password"
            aria-describedby="reg-pwd-hint"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span className="error-msg">Password must be at least 8 characters and include a letter and a number.</span>
        </div>

        <div className="field">
          <label htmlFor="reg-confirm-password">Confirm Password</label>
          <input
            id="reg-confirm-password"
            name="confirm-password"
            type={showPwd ? 'text' : 'password'}
            required
            autoComplete="new-password"
            className="input"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {confirmPassword && confirmPassword !== password && (
            <span style={{ fontSize: '0.8125rem', color: 'var(--danger)' }}>Passwords do not match.</span>
          )}
        </div>

        <button type="submit" disabled={submitting} className="btn btn-primary btn-full" style={{ marginBottom: '1.25rem' }}>
          {submitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        Already a member?{' '}
        <Link to="/login" style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>
          Sign in
        </Link>
      </p>
    </AuthSplitShell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Password Recovery | VELORA';
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ ok: boolean; resetToken?: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSent(true);
      if (res.resetToken) setResetToken(res.resetToken);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send recovery request.');
    }
  };

  return (
    <AuthSplitShell
      eyebrow="Account Recovery"
      title="Reset Password"
      subtitle="Enter your email address and we will generate a secure password reset token."
    >
      {sent ? (
        <div style={{ padding: '1.75rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
          <p style={{ marginBottom: '1.25rem' }}>
            If an active account exists for <strong>{email}</strong>, password recovery instructions have been dispatched.
          </p>
          {resetToken ? (
            <Link to={`/reset-password?token=${encodeURIComponent(resetToken)}`} className="btn btn-primary btn-full" style={{ marginBottom: '0.75rem' }}>
              Continue to Reset Password
            </Link>
          ) : null}
          <Link to="/login" className="btn btn-secondary btn-full">Return to Sign In</Link>
        </div>
      ) : (
        <>
          {errorMsg && (
            <div role="alert" style={{ padding: '0.75rem 1rem', marginBottom: '1.25rem', border: '1px solid var(--danger)', backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', fontSize: '0.875rem' }}>
              {errorMsg}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="recover-email">Email Address</label>
              <input
                id="recover-email"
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
            <button type="submit" className="btn btn-primary btn-full" style={{ marginBottom: '1rem' }}>
              Send Recovery Link
            </button>
          </form>
          <p style={{ textAlign: 'center', fontSize: '0.875rem' }}>
            <Link to="/login" style={{ color: 'var(--text-secondary)', textDecoration: 'underline' }}>
              Back to Sign In
            </Link>
          </p>
        </>
      )}
    </AuthSplitShell>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') ?? '');
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Set New Password | VELORA';
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      setDone(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  };

  return (
    <AuthSplitShell
      eyebrow="Account Recovery"
      title="Set New Password"
      subtitle="Choose a strong new password for your VELORA account."
    >
      {done ? (
        <div style={{ padding: '1.75rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
          <p style={{ marginBottom: '1.25rem' }}>Your password has been updated securely.</p>
          <Link to="/login" className="btn btn-primary btn-full">Sign In</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          {errorMsg && (
            <div role="alert" style={{ padding: '0.75rem 1rem', marginBottom: '1.25rem', border: '1px solid var(--danger)', backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', fontSize: '0.875rem' }}>
              {errorMsg}
            </div>
          )}
          <div className="field">
            <label htmlFor="reset-token">Recovery Token</label>
            <input
              id="reset-token"
              type="text"
              required
              className="input"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="reset-pwd">New Password</label>
            <input
              id="reset-pwd"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full">Update Password</button>
        </form>
      )}
    </AuthSplitShell>
  );
}
