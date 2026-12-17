import { Router } from 'express';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import { serializeProduct } from './catalog.js';

export const storeRouter = Router();

const STATUS_DISPLAY: Record<OrderStatus, string> = {
  CONFIRMED: 'Confirmed',
  ATELIER_PREPARING: 'Atelier Preparing',
  IN_TRANSIT: 'In Transit',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export function serializeOrder(o: {
  id: string;
  orderNumber: string;
  email: string;
  shippingAddress: string;
  shippingMethod: string;
  status: OrderStatus;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  promoCode: string | null;
  estimatedDelivery: string;
  createdAt: Date;
  items: {
    id: string;
    productId: string;
    name: string;
    size: string;
    color: string;
    quantity: number;
    priceCents: number;
    image: string;
  }[];
  payment?: {
    id: string;
    status: PaymentStatus;
    last4: string;
    transactionRef: string;
  } | null;
}) {
  return {
    id: o.orderNumber,
    dbId: o.id,
    date: o.createdAt.toISOString().slice(0, 10),
    email: o.email,
    status: STATUS_DISPLAY[o.status] ?? 'Confirmed',
    rawStatus: o.status,
    estimatedDelivery: o.estimatedDelivery,
    shippingAddress: o.shippingAddress,
    shippingMethod: o.shippingMethod,
    subtotal: Math.round(o.subtotalCents / 100),
    discount: Math.round(o.discountCents / 100),
    shipping: Math.round(o.shippingCents / 100),
    total: Math.round(o.totalCents / 100),
    promoCode: o.promoCode,
    items: o.items.map((it) => ({
      productId: it.productId,
      name: it.name,
      size: it.size,
      color: it.color,
      quantity: it.quantity,
      price: Math.round(it.priceCents / 100),
      image: it.image,
    })),
    payment: o.payment
      ? {
          id: o.payment.id,
          status: o.payment.status,
          last4: o.payment.last4,
          transactionRef: o.payment.transactionRef,
        }
      : undefined,
  };
}

// Wishlist
storeRouter.get('/wishlist', requireAuth, async (req: AuthenticatedRequest, res) => {
  const items = await prisma.wishlistItem.findMany({
    where: { userId: req.auth!.userId },
    include: { product: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({
    productIds: items.map((i) => i.productId),
    products: items.map((i) => serializeProduct(i.product)),
  });
});

storeRouter.post('/wishlist/:productId', requireAuth, async (req: AuthenticatedRequest, res) => {
  const productId = String(req.params.productId);
  await prisma.wishlistItem.upsert({
    where: { userId_productId: { userId: req.auth!.userId, productId } },
    update: {},
    create: { userId: req.auth!.userId, productId },
  });
  res.status(201).json({ ok: true });
});

storeRouter.delete('/wishlist/:productId', requireAuth, async (req: AuthenticatedRequest, res) => {
  const productId = String(req.params.productId);
  await prisma.wishlistItem.deleteMany({
    where: { userId: req.auth!.userId, productId },
  });
  res.json({ ok: true });
});

// Cart
storeRouter.get('/cart', requireAuth, async (req: AuthenticatedRequest, res) => {
  const items = await prisma.cartItem.findMany({
    where: { userId: req.auth!.userId },
    include: { product: true },
    orderBy: { createdAt: 'asc' },
  });
  res.json({
    items: items.map((i) => ({
      id: i.id,
      key: `${i.productId}__${i.size}__${i.color}`,
      productId: i.productId,
      slug: i.product.slug,
      name: i.product.name,
      price: Math.round(i.product.priceCents / 100),
      image: Array.isArray(i.product.imagesJson) ? (i.product.imagesJson as string[])[0] : '/images/hero-editorial.jpg',
      size: i.size,
      color: i.color,
      quantity: i.quantity,
    })),
  });
});

storeRouter.post('/cart', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    productId: z.string().min(1),
    size: z.string().min(1),
    color: z.string().min(1),
    quantity: z.number().int().min(1).max(20).default(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid cart item payload' });
    return;
  }

  const { productId, size, color, quantity } = parsed.data;
  const item = await prisma.cartItem.upsert({
    where: { userId_productId_size_color: { userId: req.auth!.userId, productId, size, color } },
    update: { quantity: { increment: quantity } },
    create: { userId: req.auth!.userId, productId, size, color, quantity },
  });
  res.status(201).json({ item });
});

storeRouter.patch('/cart/:itemId', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schema = z.object({ quantity: z.number().int().min(0).max(20) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid quantity' });
    return;
  }

  const itemId = String(req.params.itemId);
  if (parsed.data.quantity === 0) {
    await prisma.cartItem.deleteMany({ where: { id: itemId, userId: req.auth!.userId } });
    res.json({ ok: true });
    return;
  }

  await prisma.cartItem.updateMany({
    where: { id: itemId, userId: req.auth!.userId },
    data: { quantity: parsed.data.quantity },
  });
  res.json({ ok: true });
});

storeRouter.delete('/cart/:itemId', requireAuth, async (req: AuthenticatedRequest, res) => {
  const itemId = String(req.params.itemId);
  await prisma.cartItem.deleteMany({ where: { id: itemId, userId: req.auth!.userId } });
  res.json({ ok: true });
});

// Checkout & Order Creation
const createOrderSchema = z.object({
  email: z.string().trim().email(),
  shippingAddress: z.string().trim().min(5).max(400),
  shippingMethod: z.enum(['standard', 'express']).default('standard'),
  promoCode: z.string().trim().optional(),
  cardLast4: z.string().regex(/^\d{4}$/).default('4242'),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        size: z.string().min(1),
        color: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1),
});

storeRouter.post('/orders', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid checkout submission', details: parsed.error.flatten() });
    return;
  }

  const { email, shippingAddress, shippingMethod, promoCode, cardLast4, items } = parsed.data;

  try {
    const order = await prisma.$transaction(async (tx) => {
      const productIds = items.map((i) => i.productId);
      const dbProducts = await tx.product.findMany({ where: { id: { in: productIds }, active: true } });
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));

      let subtotalCents = 0;
      const orderItemsData: {
        productId: string;
        name: string;
        size: string;
        color: string;
        quantity: number;
        priceCents: number;
        image: string;
      }[] = [];

      for (const reqItem of items) {
        const product = productMap.get(reqItem.productId);
        if (!product) {
          throw new Error(`Product ${reqItem.productId} is no longer available`);
        }
        if (product.stock < reqItem.quantity) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: reqItem.quantity } },
        });

        subtotalCents += product.priceCents * reqItem.quantity;
        const images = Array.isArray(product.imagesJson) ? (product.imagesJson as string[]) : [];
        orderItemsData.push({
          productId: product.id,
          name: product.name,
          size: reqItem.size,
          color: reqItem.color,
          quantity: reqItem.quantity,
          priceCents: product.priceCents,
          image: images[0] ?? '/images/hero-editorial.jpg',
        });
      }

      const normalizedCode = promoCode?.toUpperCase() || '';
      const discountRate = normalizedCode === 'ATELIER15' ? 0.15 : normalizedCode === 'VELORA10' ? 0.1 : 0;
      const discountCents = Math.round(subtotalCents * discountRate);
      const afterDiscount = subtotalCents - discountCents;
      const shippingCents = shippingMethod === 'express' ? 2500 : afterDiscount >= 25000 ? 0 : 1800;
      const totalCents = Math.max(0, afterDiscount + shippingCents);

      const orderNumber = `VLR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
      const txnRef = `TXN-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;

      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: req.auth?.userId ?? null,
          email,
          shippingAddress,
          shippingMethod,
          status: OrderStatus.CONFIRMED,
          subtotalCents,
          discountCents,
          shippingCents,
          totalCents,
          promoCode: discountRate > 0 ? normalizedCode : null,
          estimatedDelivery: shippingMethod === 'express' ? 'In 1–2 business days' : 'In 3–5 business days',
          items: { create: orderItemsData },
          payment: {
            create: {
              provider: 'CARD',
              status: PaymentStatus.PAID,
              amountCents: totalCents,
              last4: cardLast4,
              transactionRef: txnRef,
            },
          },
        },
        include: { items: true, payment: true },
      });

      if (req.auth?.userId) {
        await tx.cartItem.deleteMany({ where: { userId: req.auth.userId } });
      }

      return created;
    });

    res.status(201).json({ order: serializeOrder(order) });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to process order';
    res.status(400).json({ error: message });
  }
});

storeRouter.get('/orders/mine', requireAuth, async (req: AuthenticatedRequest, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.auth!.userId },
    include: { items: true, payment: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ orders: orders.map(serializeOrder) });
});

storeRouter.get('/orders/track/:orderNumber', requireAuth, async (req, res) => {
  const orderNumber = String(req.params.orderNumber).trim().toUpperCase();
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, payment: true },
  });
  if (!order) {
    res.status(404).json({ error: 'Order reference not found' });
    return;
  }
  res.json({ order: serializeOrder(order) });
});
