export interface CollectionInfo {
  slug: 'atelier' | 'essentials' | 'autumn-winter';
  title: string;
  season: string;
  subtitle: string;
  description: string;
  image: string;
}

export const COLLECTIONS: CollectionInfo[] = [
  {
    slug: 'atelier',
    title: 'Atelier 04',
    season: 'Autumn / Winter',
    subtitle: 'Architectural Tailoring & Double-Faced Wool',
    description:
      'Precision-cut outerwear, fluid mulberry silk, and full-grain leather goods crafted in limited runs across our Milan and Porto ateliers.',
    image: '/images/hero-editorial.jpg',
  },
  {
    slug: 'essentials',
    title: 'Permanent Essentials',
    season: 'Core Wardrobe',
    subtitle: 'Elevated Everyday Foundations',
    description:
      'Organic cotton poplin, Grade-A cashmere knitwear, and enduring silhouettes designed to anchor a quiet, versatile wardrobe.',
    image: '/images/women-editorial.jpg',
  },
  {
    slug: 'autumn-winter',
    title: 'Monolith',
    season: 'Capsule Collection',
    subtitle: 'Tactile Neutrals in Stone, Charcoal & Cream',
    description:
      'A study in tonal layering—felted merino, brushed wool twill, and structured tailoring built for colder latitudes.',
    image: '/images/men-editorial.jpg',
  },
];

export interface FaqItem {
  category: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Orders & Shipping',
    question: 'What are your standard and express delivery timelines?',
    answer:
      'Complimentary standard shipping arrives within 3–5 business days across North America and Europe. Express courier delivery arrives in 1–2 business days. Orders placed before 14:00 CET dispatch the same day.',
  },
  {
    category: 'Orders & Shipping',
    question: 'How can I track my VELORA order?',
    answer:
      'Once your order dispatches, you will receive an email with your tracking number. You can also check real-time status anytime on our Order Tracking page using your order reference (e.g. VLR-2026-8419) and email address.',
  },
  {
    category: 'Returns & Exchanges',
    question: 'What is your return and exchange policy?',
    answer:
      'Unworn garments with original tags and garment bags may be returned or exchanged within 30 days of delivery. Complimentary return labels are included in every parcel.',
  },
  {
    category: 'Sizing & Care',
    question: 'How do VELORA silhouettes fit?',
    answer:
      'Our tailoring and outerwear are cut for a modern, relaxed architectural drape. Take your usual size for the intended silhouette, or size down if you prefer a closer fit.',
  },
  {
    category: 'Sizing & Care',
    question: 'How should I care for double-faced wool and cashmere?',
    answer:
      'We recommend airing wool coats after wear and steaming lightly rather than frequent dry cleaning. Cashmere knits should be hand-washed cold and dried flat on a towel.',
  },
  {
    category: 'Sustainability',
    question: 'Where are VELORA garments manufactured?',
    answer:
      'VELORA partners exclusively with certified family-owned ateliers in Italy, Portugal, and Spain using RWS-certified wool, GOTS-certified organic cotton, and traceable European flax.',
  },
];

export interface DemoOrder {
  id: string;
  date: string;
  email: string;
  status: 'Confirmed' | 'Atelier Preparing' | 'In Transit' | 'Delivered';
  estimatedDelivery: string;
  shippingAddress: string;
  items: {
    productId: string;
    name: string;
    size: string;
    color: string;
    quantity: number;
    price: number;
    image: string;
  }[];
  subtotal: number;
  shipping: number;
  total: number;
}
