import { Router } from 'express';
import { OrderStatus, PaymentStatus, ProductCategory, UserRole } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { AuthenticatedRequest, requireAdmin } from '../middleware/auth.js';
import { serializeProduct } from './catalog.js';
import { serializeOrder } from './store.js';

export const adminRouter = Router();

adminRouter.use(requireAdmin);

async function recordAuditLog(
  actor: { userId: string; email: string },
  action: string,
  targetType: string,
  targetId: string,
  details: string
) {
  await prisma.auditLog.create({
    data: {
      actorId: actor.userId,
      actorEmail: actor.email,
      action,
      targetType,
      targetId,
      details,
    },
  });
}

adminRouter.get('/overview', async (_req, res) => {
  const [
    ordersCount,
    usersCount,
    activeUsersCount,
    suspendedUsersCount,
    products,
    recentOrders,
    paidPayments,
    recentAuditLogs,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: false } }),
    prisma.product.findMany({ orderBy: { stock: 'asc' } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { items: true, payment: true },
    }),
    prisma.payment.aggregate({
      where: { status: PaymentStatus.PAID },
      _sum: { amountCents: true },
    }),
    prisma.auditLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const revenue = Math.round((paidPayments._sum.amountCents ?? 0) / 100);
  const lowStockProducts = products.filter((p) => p.stock <= 8).map(serializeProduct);

  res.json({
    metrics: {
      revenue,
      ordersCount,
      customersCount: usersCount,
      activeUsersCount,
      suspendedUsersCount,
      activeProductsCount: products.filter((p) => p.active).length,
      lowStockCount: lowStockProducts.length,
    },
    lowStockProducts,
    recentOrders: recentOrders.map(serializeOrder),
    recentAuditLogs,
  });
});

// User Management (View, Search, Activate/Deactivate, Update Role, Delete)
adminRouter.get('/customers', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status : 'all';
  const role = typeof req.query.role === 'string' ? req.query.role : 'all';

  const where: Record<string, unknown> = {};
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (status === 'active') where.isActive = true;
  else if (status === 'suspended') where.isActive = false;

  if (role === 'USER' || role === 'ADMIN') {
    where.role = role as UserRole;
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      orders: { select: { totalCents: true } },
    },
  });

  res.json({
    customers: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      tier: u.tier,
      ordersCount: u.orders.length,
      totalSpent: Math.round(u.orders.reduce((s, o) => s + o.totalCents, 0) / 100),
      lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString().slice(0, 10) : null,
      joinedAt: u.createdAt.toISOString().slice(0, 10),
    })),
  });
});

adminRouter.patch('/users/:id/status', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({ isActive: z.boolean() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status payload' });
    return;
  }

  const targetId = String(req.params.id);
  if (targetId === req.auth!.userId && !parsed.data.isActive) {
    res.status(400).json({ error: 'Administrators cannot suspend their own account' });
    return;
  }

  const updated = await prisma.user.update({
    where: { id: targetId },
    data: { isActive: parsed.data.isActive },
  });

  await recordAuditLog(
    req.auth!,
    parsed.data.isActive ? 'USER_ACTIVATED' : 'USER_SUSPENDED',
    'User',
    updated.id,
    `${updated.email} marked as ${parsed.data.isActive ? 'active' : 'suspended'}`
  );

  res.json({ ok: true, isActive: updated.isActive });
});

adminRouter.patch('/users/:id/role', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({ role: z.enum(['USER', 'ADMIN']) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid role' });
    return;
  }

  const targetId = String(req.params.id);
  if (targetId === req.auth!.userId && parsed.data.role !== 'ADMIN') {
    res.status(400).json({ error: 'Administrators cannot demote their own account' });
    return;
  }

  const updated = await prisma.user.update({
    where: { id: targetId },
    data: { role: parsed.data.role as UserRole },
  });

  await recordAuditLog(
    req.auth!,
    'USER_ROLE_UPDATED',
    'User',
    updated.id,
    `Updated ${updated.email} role to ${updated.role}`
  );

  res.json({ ok: true, role: updated.role });
});

adminRouter.delete('/users/:id', async (req: AuthenticatedRequest, res) => {
  const targetId = String(req.params.id);
  if (targetId === req.auth!.userId) {
    res.status(400).json({ error: 'Administrators cannot delete their own account' });
    return;
  }

  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  await prisma.user.delete({ where: { id: targetId } });
  await recordAuditLog(
    req.auth!,
    'USER_DELETED',
    'User',
    targetId,
    `Deleted user account ${target.email}`
  );

  res.json({ ok: true });
});

adminRouter.get('/audit-logs', async (_req, res) => {
  const logs = await prisma.auditLog.findMany({
    take: 100,
    orderBy: { createdAt: 'desc' },
  });
  res.json({ logs });
});

// Products & Inventory Management
adminRouter.get('/products', async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ products: products.map(serializeProduct) });
});

const productUpsertSchema = z.object({
  name: z.string().trim().min(2).max(150),
  slug: z.string().trim().min(2).max(150).optional(),
  category: z.enum(['WOMEN', 'MEN', 'UNISEX', 'KIDS']),
  collectionSlug: z.string().trim().min(2).default('essentials'),
  subcategory: z.string().trim().min(2),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  badge: z.string().trim().optional().nullable(),
  description: z.string().trim().min(5),
  fabric: z.string().trim().default('100% Natural Fibres'),
  care: z.string().trim().default('Specialist dry clean only.'),
  fit: z.string().trim().default('Relaxed architectural fit.'),
  image: z.string().trim().default('/images/hero-editorial.jpg'),
  active: z.boolean().default(true),
  featured: z.boolean().default(false),
});

adminRouter.post('/products', async (req: AuthenticatedRequest, res) => {
  const parsed = productUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product payload', details: parsed.error.flatten() });
    return;
  }

  const d = parsed.data;
  const slug =
    d.slug ||
    d.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
      '-' +
      Math.floor(100 + Math.random() * 899);

  const created = await prisma.product.create({
    data: {
      slug,
      name: d.name,
      category: d.category as ProductCategory,
      collectionSlug: d.collectionSlug,
      subcategory: d.subcategory,
      priceCents: Math.round(d.price * 100),
      stock: d.stock,
      badge: d.badge ?? null,
      description: d.description,
      fabric: d.fabric,
      care: d.care,
      fit: d.fit,
      colorsJson: [{ name: 'Obsidian', hex: '#141413', image: d.image }],
      sizesJson: d.category === 'KIDS' ? ['4Y', '6Y', '8Y', '10Y'] : ['XS', 'S', 'M', 'L'],
      imagesJson: [d.image],
      active: d.active,
      featured: d.featured,
      isNew: true,
    },
  });

  await recordAuditLog(req.auth!, 'PRODUCT_CREATED', 'Product', created.id, `Created product ${created.name}`);
  res.status(201).json({ product: serializeProduct(created) });
});

adminRouter.patch('/products/:id', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).optional(),
    price: z.number().positive().optional(),
    stock: z.number().int().min(0).optional(),
    active: z.boolean().optional(),
    featured: z.boolean().optional(),
    badge: z.string().nullable().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product update' });
    return;
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) data.name = parsed.data.name;
  if (parsed.data.price !== undefined) data.priceCents = Math.round(parsed.data.price * 100);
  if (parsed.data.stock !== undefined) data.stock = parsed.data.stock;
  if (parsed.data.active !== undefined) data.active = parsed.data.active;
  if (parsed.data.featured !== undefined) data.featured = parsed.data.featured;
  if (parsed.data.badge !== undefined) data.badge = parsed.data.badge;

  const updated = await prisma.product.update({
    where: { id: String(req.params.id) },
    data,
  });

  await recordAuditLog(req.auth!, 'PRODUCT_UPDATED', 'Product', updated.id, `Updated ${updated.name} (stock: ${updated.stock})`);
  res.json({ product: serializeProduct(updated) });
});

adminRouter.delete('/products/:id', async (req: AuthenticatedRequest, res) => {
  const updated = await prisma.product.update({
    where: { id: String(req.params.id) },
    data: { active: false },
  });
  await recordAuditLog(req.auth!, 'PRODUCT_ARCHIVED', 'Product', updated.id, `Archived product ${updated.name}`);
  res.json({ ok: true });
});

// Orders Management
adminRouter.get('/orders', async (_req, res) => {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: { items: true, payment: true },
  });
  res.json({ orders: orders.map(serializeOrder) });
});

adminRouter.patch('/orders/:id/status', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    status: z.enum(['CONFIRMED', 'ATELIER_PREPARING', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid order status' });
    return;
  }

  const updated = await prisma.order.update({
    where: { id: String(req.params.id) },
    data: { status: parsed.data.status as OrderStatus },
    include: { items: true, payment: true },
  });

  await recordAuditLog(
    req.auth!,
    'ORDER_STATUS_UPDATED',
    'Order',
    updated.id,
    `Order ${updated.orderNumber} status -> ${updated.status}`
  );
  res.json({ order: serializeOrder(updated) });
});

// Payments & Refunds
adminRouter.get('/payments', async (_req, res) => {
  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      order: { select: { orderNumber: true, email: true } },
    },
  });

  res.json({
    payments: payments.map((p) => ({
      id: p.id,
      orderNumber: p.order.orderNumber,
      customerEmail: p.order.email,
      provider: p.provider,
      status: p.status,
      amount: Math.round(p.amountCents / 100),
      last4: p.last4,
      transactionRef: p.transactionRef,
      createdAt: p.createdAt.toISOString().slice(0, 10),
    })),
  });
});

adminRouter.patch('/payments/:id/refund', async (req: AuthenticatedRequest, res) => {
  const payment = await prisma.payment.update({
    where: { id: String(req.params.id) },
    data: { status: PaymentStatus.REFUNDED },
  });
  await recordAuditLog(
    req.auth!,
    'PAYMENT_REFUNDED',
    'Payment',
    payment.id,
    `Refunded payment ${payment.transactionRef}`
  );
  res.json({ payment });
});
