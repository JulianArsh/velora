import { Router } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { AuthenticatedRequest, requireAuth, setAuthCookie, signToken } from '../middleware/auth.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must contain a letter')
    .regex(/\d/, 'Password must contain a number'),
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  savedAddress: z.string().trim().max(300).optional(),
});

function serializeUser(u: {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  tier: string;
  savedAddress: string;
}) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    isActive: u.isActive,
    tier: u.tier,
    savedAddress: u.savedAddress,
  };
}

authRouter.post('/register', authLimiter, asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid registration details', details: parsed.error.flatten() });
    return;
  }

  const { name, email, password } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Security: Role is always USER on self-registration; account is immediately active
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: UserRole.USER,
      isActive: true,
      lastLoginAt: new Date(),
    },
  });

  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  setAuthCookie(res, token);
  res.status(201).json({
    user: serializeUser(user),
    token,
  });
}));

authRouter.post('/login', authLimiter, asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  if (!user.isActive) {
    res.status(403).json({ error: 'This account has been suspended. Please contact VELORA Concierge.' });
    return;
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const token = signToken({ userId: updated.id, email: updated.email, role: updated.role });
  setAuthCookie(res, token);
  res.json({ user: serializeUser(updated), token });
}));

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('velora_token', { path: '/' });
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.auth!.userId } });
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user: serializeUser(user) });
}));

authRouter.patch('/profile', requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile update' });
    return;
  }

  const user = await prisma.user.update({
    where: { id: req.auth!.userId },
    data: parsed.data,
  });
  res.json({ user: serializeUser(user) });
}));

authRouter.patch('/password', requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'New password must be at least 8 characters' });
    return;
  }

  const user = await prisma.user.findUnique({ where: { id: req.auth!.userId } });
  if (!user || !(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) {
    res.status(401).json({ error: 'Current password is incorrect' });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });
  res.json({ ok: true, message: 'Password updated successfully.' });
}));

authRouter.post('/forgot-password', authLimiter, asyncHandler(async (req, res) => {
  const schema = z.object({ email: z.string().trim().email().toLowerCase() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid email address' });
    return;
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  let devResetToken: string | undefined;

  if (user && user.isActive) {
    const resetToken = crypto.randomBytes(24).toString('hex');
    const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpires },
    });
    if (process.env.NODE_ENV !== 'production') {
      devResetToken = resetToken;
    }
  }

  res.json({
    ok: true,
    message: 'If an account exists for that email, password recovery instructions have been sent.',
    resetToken: devResetToken,
  });
}));

authRouter.post('/reset-password', authLimiter, asyncHandler(async (req, res) => {
  const schema = z.object({
    token: z.string().trim().min(10),
    password: z.string().min(8).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid reset token and password (min 8 chars) are required' });
    return;
  }

  const user = await prisma.user.findFirst({
    where: {
      resetToken: parsed.data.token,
      resetTokenExpires: { gt: new Date() },
    },
  });

  if (!user) {
    res.status(400).json({ error: 'Reset token is invalid or has expired' });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetToken: null,
      resetTokenExpires: null,
    },
  });

  res.json({ ok: true, message: 'Password has been reset. You may now sign in.' });
}));
