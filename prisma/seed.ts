import { PrismaClient, ProductCategory, OrderStatus, PaymentStatus, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { PRODUCTS } from '../client/src/data/products';
import { COLLECTIONS } from '../client/src/data/siteData';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding VELORA PostgreSQL database...');

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@velora.studio').trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) {
    throw new Error('SEED_ADMIN_PASSWORD must be set in .env (min 12 characters) before running db:seed.');
  }

  const adminHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: UserRole.ADMIN,
      isActive: true,
    },
    create: {
      email: adminEmail,
      passwordHash: adminHash,
      name: 'VELORA Atelier Admin',
      role: UserRole.ADMIN,
      isActive: true,
      tier: 'House Director',
      savedAddress: '',
    },
  });

  for (const col of COLLECTIONS) {
    await prisma.collection.upsert({
      where: { slug: col.slug },
      update: {
        title: col.title,
        season: col.season,
        subtitle: col.subtitle,
        description: col.description,
        image: col.image,
      },
      create: {
        slug: col.slug,
        title: col.title,
        season: col.season,
        subtitle: col.subtitle,
        description: col.description,
        image: col.image,
      },
    });
  }

  for (const p of PRODUCTS) {
    const categoryEnum =
      p.category === 'women'
        ? ProductCategory.WOMEN
        : p.category === 'men'
          ? ProductCategory.MEN
          : p.category === 'unisex'
            ? ProductCategory.UNISEX
            : ProductCategory.KIDS;

    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        category: categoryEnum,
        collectionSlug: p.collection,
        subcategory: p.subcategory,
        priceCents: p.price * 100,
        originalPriceCents: p.originalPrice ? p.originalPrice * 100 : null,
        badge: p.badge ?? null,
        description: p.description,
        fabric: p.fabric,
        care: p.care,
        fit: p.fit,
        colorsJson: p.colors as unknown as object,
        sizesJson: p.sizes as unknown as object,
        imagesJson: p.images as unknown as object,
        featured: Boolean(p.featured),
        isNew: Boolean(p.isNew),
      },
      create: {
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: categoryEnum,
        collectionSlug: p.collection,
        subcategory: p.subcategory,
        priceCents: p.price * 100,
        originalPriceCents: p.originalPrice ? p.originalPrice * 100 : null,
        badge: p.badge ?? null,
        description: p.description,
        fabric: p.fabric,
        care: p.care,
        fit: p.fit,
        colorsJson: p.colors as unknown as object,
        sizesJson: p.sizes as unknown as object,
        imagesJson: p.images as unknown as object,
        stock: p.id === 'vlr-010' ? 4 : 24,
        featured: Boolean(p.featured),
        isNew: Boolean(p.isNew),
        active: true,
      },
    });
  }

  console.log('Seeded admin account:', admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
