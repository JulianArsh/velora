import { Router } from 'express';
import { ProductCategory } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

export const catalogRouter = Router();

catalogRouter.use(requireAuth);

export function serializeProduct(p: {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  collectionSlug: string;
  subcategory: string;
  priceCents: number;
  originalPriceCents: number | null;
  badge: string | null;
  description: string;
  fabric: string;
  care: string;
  fit: string;
  colorsJson: unknown;
  sizesJson: unknown;
  imagesJson: unknown;
  stock: number;
  featured: boolean;
  isNew: boolean;
  active: boolean;
}) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category.toLowerCase(),
    collection: p.collectionSlug,
    subcategory: p.subcategory,
    price: Math.round(p.priceCents / 100),
    originalPrice: p.originalPriceCents ? Math.round(p.originalPriceCents / 100) : undefined,
    badge: p.badge ?? undefined,
    description: p.description,
    fabric: p.fabric,
    care: p.care,
    fit: p.fit,
    colors: p.colorsJson,
    sizes: p.sizesJson,
    images: p.imagesJson,
    stock: p.stock,
    featured: p.featured,
    isNew: p.isNew,
    active: p.active,
  };
}

catalogRouter.get('/collections', async (_req, res) => {
  const collections = await prisma.collection.findMany({ orderBy: { createdAt: 'asc' } });
  res.json({ collections });
});

catalogRouter.get('/products', async (req, res) => {
  const { category, collection, subcategory, size, color, minPrice, maxPrice, onSale, q, sort } = req.query;

  const where: Record<string, unknown> = { active: true };

  if (typeof category === 'string' && category !== 'all') {
    const upper = category.toUpperCase();
    if (upper === 'WOMEN' || upper === 'MEN' || upper === 'UNISEX' || upper === 'KIDS') {
      where.category = upper as ProductCategory;
    }
  }
  if (typeof collection === 'string' && collection !== 'all') {
    where.collectionSlug = collection;
  }
  if (typeof subcategory === 'string' && subcategory !== 'all') {
    where.subcategory = subcategory;
  }
  if (onSale === 'true') {
    where.originalPriceCents = { not: null };
  }
  if (typeof minPrice === 'string' && !Number.isNaN(Number(minPrice))) {
    where.priceCents = { ...((where.priceCents as object) ?? {}), gte: Math.round(Number(minPrice) * 100) };
  }
  if (typeof maxPrice === 'string' && !Number.isNaN(Number(maxPrice))) {
    where.priceCents = { ...((where.priceCents as object) ?? {}), lte: Math.round(Number(maxPrice) * 100) };
  }
  if (typeof q === 'string' && q.trim().length > 0) {
    const term = q.trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { subcategory: { contains: term, mode: 'insensitive' } },
      { description: { contains: term, mode: 'insensitive' } },
      { fabric: { contains: term, mode: 'insensitive' } },
    ];
  }

  let orderBy: Record<string, 'asc' | 'desc'> = { featured: 'desc' };
  if (sort === 'price-asc') orderBy = { priceCents: 'asc' };
  else if (sort === 'price-desc') orderBy = { priceCents: 'desc' };
  else if (sort === 'newest') orderBy = { isNew: 'desc' };

  const products = await prisma.product.findMany({ where, orderBy });
  let serialized = products.map(serializeProduct);

  if (typeof size === 'string' && size !== 'all') {
    serialized = serialized.filter((p) => Array.isArray(p.sizes) && p.sizes.includes(size));
  }
  if (typeof color === 'string' && color !== 'all') {
    serialized = serialized.filter(
      (p) => Array.isArray(p.colors) && p.colors.some((c: { name?: string }) => c.name?.toLowerCase() === color.toLowerCase())
    );
  }

  res.json({ products: serialized });
});

catalogRouter.get('/products/:slug', async (req, res) => {
  const product = await prisma.product.findUnique({ where: { slug: req.params.slug } });
  if (!product || !product.active) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  res.json({ product: serializeProduct(product) });
});
