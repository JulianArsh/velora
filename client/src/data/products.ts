export type Category = 'women' | 'men' | 'unisex' | 'kids';
export type CollectionSlug = 'atelier' | 'essentials' | 'autumn-winter';

export interface ProductColor {
  name: string;
  hex: string;
  image?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Category;
  collection: CollectionSlug;
  subcategory: string;
  price: number;
  originalPrice?: number;
  badge?: string;
  description: string;
  fabric: string;
  care: string;
  fit: string;
  stock?: number;
  colors: ProductColor[];
  sizes: string[];
  images: string[];
  featured?: boolean;
  isNew?: boolean;
}

export const PRODUCTS: Product[] = [
  {
    id: 'vlr-001',
    slug: 'double-faced-wool-trench-coat',
    name: 'Double-Faced Wool Trench Coat',
    category: 'women',
    collection: 'atelier',
    subcategory: 'Outerwear',
    price: 580,
    badge: 'Atelier',
    featured: true,
    isNew: true,
    description:
      'Cut for an enveloping, architectural drape from double-faced virgin wool. Finished with hand-stitched seams, horn buttons, and a detachable storm belt.',
    fabric: '100% Virgin Wool (Double-Faced, 620 gsm)',
    care: 'Specialist dry clean only. Store on a wide cedar hanger.',
    fit: 'Relaxed oversized silhouette. Take your normal size for a draped fit.',
    colors: [
      { name: 'Camel', hex: '#C2A887', image: '/images/hero-editorial.jpg' },
      { name: 'Obsidian', hex: '#181817', image: '/images/women-editorial.jpg' },
      { name: 'Oatmeal', hex: '#DDD4C6', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    images: [
      '/images/hero-editorial.jpg',
      '/images/women-editorial.jpg',
      '/images/men-editorial.jpg',
    ],
  },
  {
    id: 'vlr-002',
    slug: 'structured-virgin-wool-blazer',
    name: 'Structured Virgin Wool Blazer',
    category: 'women',
    collection: 'essentials',
    subcategory: 'Tailoring',
    price: 390,
    badge: 'New',
    featured: true,
    isNew: true,
    description:
      'Single-breasted tailored blazer with lightly padded shoulders, sharp notch lapels, and a fluid cupro lining for effortless layering.',
    fabric: '96% Virgin Wool, 4% Elastane; Lining: 100% Cupro',
    care: 'Dry clean only. Steam lightly inside out.',
    fit: 'Tailored through the waist with a slightly elongated hem.',
    colors: [
      { name: 'Obsidian', hex: '#141413', image: '/images/women-editorial.jpg' },
      { name: 'Stone', hex: '#A79F93', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    images: [
      '/images/women-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
  {
    id: 'vlr-003',
    slug: 'ribbed-cashmere-crewneck',
    name: 'Ribbed Cashmere Crewneck',
    category: 'women',
    collection: 'essentials',
    subcategory: 'Knitwear',
    price: 320,
    featured: true,
    description:
      'Knitted from Grade-A Inner Mongolian cashmere in a substantial 7-gauge fisherman rib. Softly dropped shoulders and wide ribbed cuffs.',
    fabric: '100% Recycled & Virgin Cashmere',
    care: 'Hand wash cold with wool detergent. Dry flat.',
    fit: 'Boxy relaxed fit.',
    colors: [
      { name: 'Alabaster', hex: '#F3EFE6', image: '/images/hero-editorial.jpg' },
      { name: 'Heather Grey', hex: '#8D8B86', image: '/images/men-editorial.jpg' },
      { name: 'Espresso', hex: '#3B2F28', image: '/images/women-editorial.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    images: [
      '/images/hero-editorial.jpg',
      '/images/women-editorial.jpg',
    ],
  },
  {
    id: 'vlr-004',
    slug: 'pleated-wide-leg-wool-trousers',
    name: 'Pleated Wide-Leg Wool Trousers',
    category: 'women',
    collection: 'autumn-winter',
    subcategory: 'Trousers',
    price: 260,
    featured: true,
    description:
      'High-waisted tailored trousers featuring double front pleats, deep side pockets, and a full-length wide leg that pools cleanly over footwear.',
    fabric: '100% Responsible Wool Standard Twill',
    care: 'Dry clean only. Press with a damp cloth.',
    fit: 'High rise, wide leg. True to size.',
    colors: [
      { name: 'Stone', hex: '#B5ADA1', image: '/images/women-editorial.jpg' },
      { name: 'Obsidian', hex: '#141413', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    images: [
      '/images/women-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
  {
    id: 'vlr-005',
    slug: 'bias-cut-silk-slip-dress',
    name: 'Bias-Cut Silk Slip Dress',
    category: 'women',
    collection: 'atelier',
    subcategory: 'Dresses',
    price: 410,
    badge: 'Atelier',
    isNew: true,
    description:
      'Cut on the bias from heavyweight mulberry silk satin for a liquid drape that skims the silhouette. Delicate rouleau straps and French seams.',
    fabric: '100% Mulberry Silk Satin (30 momme)',
    care: 'Specialist dry clean only.',
    fit: 'Fluid bias cut, midi length.',
    colors: [
      { name: 'Espresso', hex: '#342A24', image: '/images/women-editorial.jpg' },
      { name: 'Ivory', hex: '#F5F1E8', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    images: [
      '/images/women-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
  {
    id: 'vlr-006',
    slug: 'crisp-organic-poplin-shirt',
    name: 'Crisp Organic Poplin Shirt',
    category: 'men',
    collection: 'essentials',
    subcategory: 'Shirts',
    price: 185,
    featured: true,
    description:
      'Woven from compact-spun organic cotton poplin with a subtle architectural crispness. Features a concealed placket, mother-of-pearl buttons, and curved hem.',
    fabric: '100% GOTS-Certified Organic Cotton',
    care: 'Machine wash cold gentle cycle. Line dry.',
    fit: 'Relaxed contemporary cut.',
    colors: [
      { name: 'Optic White', hex: '#FAFAFA', image: '/images/men-editorial.jpg' },
      { name: 'Sand', hex: '#D8CEBE', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    images: [
      '/images/men-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
  {
    id: 'vlr-007',
    slug: 'charcoal-cashmere-overcoat',
    name: 'Charcoal Cashmere Overcoat',
    category: 'men',
    collection: 'atelier',
    subcategory: 'Outerwear',
    price: 720,
    badge: 'Atelier',
    featured: true,
    isNew: true,
    description:
      'A cornerstone of the VELORA menswear wardrobe. Tailored from Italian brushed wool-cashmere with welt pockets, a single back vent, and clean raglan sleeves.',
    fabric: '85% Virgin Wool, 15% Cashmere',
    care: 'Specialist dry clean only.',
    fit: 'Relaxed over tailoring or knitwear.',
    colors: [
      { name: 'Charcoal', hex: '#373736', image: '/images/men-editorial.jpg' },
      { name: 'Camel', hex: '#C2A887', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    images: [
      '/images/men-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
  {
    id: 'vlr-008',
    slug: 'brushed-wool-overshirt-jacket',
    name: 'Brushed Wool Overshirt Jacket',
    category: 'men',
    collection: 'autumn-winter',
    subcategory: 'Outerwear',
    price: 295,
    featured: true,
    description:
      'Boxy utility overshirt crafted from felted merino wool. Designed with tonal horn buttons, twin chest pockets, and clean topstitching.',
    fabric: '100% Felted Merino Wool',
    care: 'Dry clean or air out between wears.',
    fit: 'Boxy cropped fit.',
    colors: [
      { name: 'Heather Grey', hex: '#888682', image: '/images/men-editorial.jpg' },
      { name: 'Obsidian', hex: '#141413', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    images: [
      '/images/men-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
  {
    id: 'vlr-009',
    slug: 'merino-mock-neck-knit',
    name: 'Merino Mock-Neck Knit',
    category: 'men',
    collection: 'essentials',
    subcategory: 'Knitwear',
    price: 210,
    description:
      'Fine-gauge 12-gg extra-fine merino wool sweater designed to layer seamlessly beneath tailored coats and blazers.',
    fabric: '100% Extra-Fine Australian Merino Wool',
    care: 'Hand wash cold. Dry flat.',
    fit: 'Slim tailored fit.',
    colors: [
      { name: 'Cream', hex: '#EFECE6', image: '/images/men-editorial.jpg' },
      { name: 'Charcoal', hex: '#373736', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    images: [
      '/images/men-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
  {
    id: 'vlr-010',
    slug: 'architectural-calfskin-tote',
    name: 'Architectural Calfskin Tote',
    category: 'women',
    collection: 'atelier',
    subcategory: 'Accessories',
    price: 540,
    badge: 'Limited',
    featured: true,
    description:
      'Handcrafted in Spain from full-grain vegetable-tanned calfskin. Unlined raw interior with a detachable zipped pouch and wide shoulder straps.',
    fabric: '100% Full-Grain Italian Calfskin',
    care: 'Wipe with a soft dry cloth. Store in dust bag.',
    fit: 'Holds a 16-inch laptop and daily essentials (38 × 32 × 14 cm).',
    colors: [
      { name: 'Obsidian', hex: '#141413', image: '/images/women-editorial.jpg' },
      { name: 'Warm Sand', hex: '#C7B8A5', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['One Size'],
    images: [
      '/images/women-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
  {
    id: 'vlr-011',
    slug: 'organic-linen-atelier-overshirt',
    name: 'Organic Linen Atelier Overshirt',
    category: 'kids',
    collection: 'essentials',
    subcategory: 'Shirts',
    price: 95,
    isNew: true,
    featured: true,
    description:
      'Softly washed European flax linen overshirt for effortless everyday movement. Natural corozo nut buttons and relaxed patch pockets.',
    fabric: '100% European Flax Linen',
    care: 'Machine wash 30°C gentle. Tumble dry low.',
    fit: 'Relaxed, easy-to-layer fit.',
    colors: [
      { name: 'Oatmeal', hex: '#DDD4C6', image: '/images/kids-editorial.jpg' },
      { name: 'Optic White', hex: '#FAFAFA', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['4Y', '6Y', '8Y', '10Y', '12Y'],
    images: [
      '/images/kids-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
  {
    id: 'vlr-012',
    slug: 'brushed-cotton-knit-trousers',
    name: 'Brushed Cotton Knit Trousers',
    category: 'kids',
    collection: 'essentials',
    subcategory: 'Trousers',
    price: 78,
    description:
      'Supple organic cotton interlock trousers with an elasticated drawstring waist and tapered ankle cuffs designed for all-day comfort.',
    fabric: '100% Organic Combed Cotton',
    care: 'Machine wash 30°C. Do not bleach.',
    fit: 'Comfortable relaxed fit.',
    colors: [
      { name: 'Warm Cream', hex: '#EFE9DD', image: '/images/kids-editorial.jpg' },
      { name: 'Stone', hex: '#B5ADA1', image: '/images/hero-editorial.jpg' },
    ],
    sizes: ['4Y', '6Y', '8Y', '10Y', '12Y'],
    images: [
      '/images/kids-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
  {
    id: 'vlr-013',
    slug: 'heavyweight-loopback-hoodie',
    name: 'Heavyweight Loopback Hoodie',
    category: 'unisex',
    collection: 'essentials',
    subcategory: 'Hoodies & Sweatshirts',
    price: 165,
    originalPrice: 195,
    badge: 'Best Seller',
    featured: true,
    isNew: true,
    description:
      'Boxy unisex silhouette knitted from 480 gsm organic French terry cotton. Double-lined hood, dropped shoulders, and clean rib-knit cuffs.',
    fabric: '100% GOTS-Certified Organic Cotton (480 gsm)',
    care: 'Machine wash cold gentle. Dry flat.',
    fit: 'Oversized unisex fit.',
    colors: [
      { name: 'Oatmeal', hex: '#DDD4C6', image: '/images/hero-editorial.jpg' },
      { name: 'Obsidian', hex: '#141413', image: '/images/men-editorial.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    images: [
      '/images/hero-editorial.jpg',
      '/images/men-editorial.jpg',
    ],
  },
  {
    id: 'vlr-014',
    slug: 'architectural-unisex-selvedge-denim',
    name: 'Architectural Selvedge Denim',
    category: 'unisex',
    collection: 'autumn-winter',
    subcategory: 'Jeans & Trousers',
    price: 225,
    badge: 'Trending',
    featured: true,
    description:
      'Straight-leg unisex jeans crafted from 13.5 oz Japanese organic cotton selvedge denim in an unwashed raw stone rinse.',
    fabric: '100% Japanese Organic Cotton Denim',
    care: 'Wash cold sparingly inside out. Line dry.',
    fit: 'Relaxed straight leg.',
    colors: [
      { name: 'Charcoal', hex: '#373736', image: '/images/men-editorial.jpg' },
      { name: 'Stone', hex: '#B5ADA1', image: '/images/women-editorial.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    images: [
      '/images/men-editorial.jpg',
      '/images/women-editorial.jpg',
    ],
  },
  {
    id: 'vlr-015',
    slug: 'minimalist-calfskin-derby-shoes',
    name: 'Minimalist Calfskin Derby Shoes',
    category: 'unisex',
    collection: 'atelier',
    subcategory: 'Shoes',
    price: 380,
    originalPrice: 440,
    badge: 'Sale',
    featured: true,
    description:
      'Hand-lasted in Portugal from supple full-grain calfskin with a stacked leather welt and Vibram rubber outsole.',
    fabric: '100% Italian Calfskin Upper & Lining',
    care: 'Condition with neutral wax polish.',
    fit: 'True to European sizing.',
    colors: [
      { name: 'Obsidian', hex: '#141413', image: '/images/women-editorial.jpg' },
    ],
    sizes: ['38', '39', '40', '41', '42', '43', '44'],
    images: [
      '/images/women-editorial.jpg',
      '/images/hero-editorial.jpg',
    ],
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
