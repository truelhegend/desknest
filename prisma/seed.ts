import { PrismaClient, OrderStatus, ReviewStatus, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { toJsonList } from "../lib/db/parse";

const prisma = new PrismaClient();

type SeedProduct = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  colors: string[];
  features: string[];
  style: string;
  isFeatured?: boolean;
  isNew?: boolean;
  stock?: number;
};

const IMG = {
  pink: "/images/product-1.jfif",
  black: "/images/product-2.png",
  marble: "/images/product-3.jfif",
  floral: "/images/product-4.jfif",
  mint: "/images/product-5.jfif",
  rose: "/images/product-6.jfif",
  detail: "/images/product-7.png",
  workspace: "/images/product-8.jfif",
  lifestyle: "/images/product-9.png",
  collection: "/images/product-10.png",
};

const FEATURES = [
  "Eco-Friendly Paper",
  "Multi Compartments",
  "Lightweight & Portable",
  "Stylish Design",
  "Elegant Gold Accents",
];

const products: SeedProduct[] = [
  {
    name: "Blush Multi-Pocket Desk Organizer",
    slug: "blush-multi-pocket-desk-organizer",
    tagline: "Our signature soft-pink organizer with elegant gold trim.",
    description:
      "A soft matte pink paper desk organizer with three generous compartments, an open drawer for smaller treasures, and elegant gold edges. Made from sustainably sourced, high-quality paper, it's lightweight, sturdy, and endlessly pretty on any desk. Keeps pens, sticky notes, notebooks and tech within arm's reach while looking effortlessly premium.",
    price: 3200,
    compareAtPrice: 4000,
    images: [IMG.pink, IMG.detail, IMG.lifestyle],
    colors: ["Pink Chic"],
    features: FEATURES,
    style: "pink-chic",
    isFeatured: true,
    isNew: true,
    stock: 140,
  },
  {
    name: "Modern Noir Desk Organizer",
    slug: "modern-noir-desk-organizer",
    tagline: "Sleek black paper organizer for a bold, minimal desk.",
    description:
      "Crafted from premium black paper with a whisper-soft texture and gold edge detailing, the Modern Noir organizer brings quiet drama to your workspace. Five compartments plus a drawer keep everything organized while its matte finish resists fingerprints and pairs beautifully with any aesthetic.",
    price: 3500,
    compareAtPrice: 4200,
    images: [IMG.black, IMG.workspace, IMG.detail],
    colors: ["Modern Black"],
    features: FEATURES,
    style: "modern-black",
    isFeatured: true,
    stock: 110,
  },
  {
    name: "Marble Elegance Desk Organizer",
    slug: "marble-elegance-desk-organizer",
    tagline: "Timeless marble-finish paper organizer with gold veins.",
    description:
      "Bring gallery-worthy calm to your desk with our Marble Elegance organizer. Its creamy paper surface is finished with delicate gold-vein marble print and gold-leaf edging. Light as air yet surprisingly sturdy, it's the eco-conscious way to add luxury to your daily workflow.",
    price: 3800,
    compareAtPrice: 4600,
    images: [IMG.marble, IMG.lifestyle, IMG.black],
    colors: ["Marble Elegance"],
    features: FEATURES,
    style: "marble",
    isFeatured: true,
    isNew: true,
    stock: 95,
  },
  {
    name: "Botanical Floral Desk Organizer",
    slug: "botanical-floral-desk-organizer",
    tagline: "Delicate botanical print with a soft blush base.",
    description:
      "Adorned with hand-drawn botanical florals in soft blush tones, this organizer turns your desk into a little garden. Featuring a deep storage tray and three compartments, it holds everything from washi tape to wireless earbuds while keeping your corner of the world in bloom.",
    price: 3400,
    images: [IMG.floral, IMG.detail, IMG.lifestyle],
    colors: ["Floral Style"],
    features: FEATURES,
    style: "floral",
    isFeatured: true,
    stock: 80,
  },
  {
    name: "Mint Minimal Desk Organizer",
    slug: "mint-minimal-desk-organizer",
    tagline: "Fresh mint paper organizer for calm, focused days.",
    description:
      "Clean lines, a serene mint finish, and warm gold details. The Mint Minimal organizer is designed for anyone who wants a calmer, tidier desk. Compact enough for small spaces yet spacious enough for your daily essentials — all in eco-friendly paper.",
    price: 3000,
    compareAtPrice: 3600,
    images: [IMG.mint, IMG.workspace, IMG.detail],
    colors: ["Mint Fresh"],
    features: FEATURES,
    style: "mint",
    isFeatured: true,
    stock: 120,
  },
  {
    name: "Rose Gold Edge Desk Organizer",
    slug: "rose-gold-edge-desk-organizer",
    tagline: "Blush paper with luminous rose-gold edges.",
    description:
      "Our best-selling blush organizer reimagined with luminous rose-gold edges and a deep stationery drawer. The multi-compartment design keeps your pens, clips and notebooks perfectly sorted, while the premium paper build keeps it featherlight. A true desk centerpiece.",
    price: 4200,
    images: [IMG.rose, IMG.pink, IMG.lifestyle],
    colors: ["Pink Chic"],
    features: FEATURES,
    style: "pink-chic",
    isFeatured: true,
    isNew: true,
    stock: 70,
  },
  {
    name: "Studio Black Drawer Organizer",
    slug: "studio-black-drawer-organizer",
    tagline: "Expanded black organizer with a sliding drawer.",
    description:
      "The Studio Black Drawer Organizer is the workhorse of the collection. Crafted from dense, double-walled black paper with a smooth matte finish and gold edging, it offers six compartments and a sliding drawer for all your desktop overflow. Sustainably made, endlessly useful.",
    price: 4500,
    images: [IMG.black, IMG.workspace, IMG.collection],
    colors: ["Modern Black"],
    features: FEATURES,
    style: "modern-black",
    stock: 60,
  },
  {
    name: "Ivory Marble Corner Organizer",
    slug: "ivory-marble-corner-organizer",
    tagline: "Space-saving marble organizer designed for corners.",
    description:
      "Make the most of every inch with our Ivory Marble Corner Organizer. Its clever curved design fits snugly into desk corners, with a raised shelf for display-worthy stationery and gold-vein marble finish. Lightweight paper construction with surprising strength.",
    price: 4000,
    images: [IMG.marble, IMG.lifestyle, IMG.mint],
    colors: ["Marble Elegance"],
    features: FEATURES,
    style: "marble",
    isNew: true,
    stock: 55,
  },
];

const reviewSeeds = [
  {
    productSlug: "blush-multi-pocket-desk-organizer",
    reviews: [
      {
        rating: 5,
        title: "Beautiful and so well made",
        comment:
          "I was skeptical about a paper organizer but this is genuinely sturdy. The blush color is softer and prettier in person, and the gold trim is elegant. My desk looks so much calmer now.",
        status: ReviewStatus.APPROVED,
      },
      {
        rating: 5,
        title: "Perfect gift",
        comment:
          "Bought this for my work-from-home bestie and she adores it. Feels premium, super lightweight, and the drawer is such a clever touch.",
        status: ReviewStatus.APPROVED,
      },
      {
        rating: 4,
        title: "Lovely but compartments are snug",
        comment:
          "Really pretty and eco-friendly. Compartments are a touch snug for my chunky highlighters, but it works perfectly for pens and sticky notes.",
        status: ReviewStatus.APPROVED,
      },
      {
        rating: 5,
        title: "Eco-conscious and chic",
        comment:
          "Love that it's paper and recyclable. It arrived flat and popped into shape in seconds. Five stars for the sustainable design.",
        status: ReviewStatus.PENDING,
      },
    ],
  },
  {
    productSlug: "modern-noir-desk-organizer",
    reviews: [
      {
        rating: 5,
        title: "Sleek and sturdy",
        comment:
          "The matte black finish is gorgeous and the gold edges add just the right touch of luxe. It holds everything I throw at it.",
        status: ReviewStatus.APPROVED,
      },
      {
        rating: 4,
        title: "Great quality",
        comment: "Very solid construction. Wish it had one more small compartment but otherwise perfect.",
        status: ReviewStatus.APPROVED,
      },
      {
        rating: 2,
        title: "Expected darker black",
        comment: "It's more of a charcoal than true black. Otherwise fine quality.",
        status: ReviewStatus.PENDING,
      },
    ],
  },
  {
    productSlug: "marble-elegance-desk-organizer",
    reviews: [
      {
        rating: 5,
        title: "Stunning in person",
        comment:
          "The marble print and gold veins look expensive — guests always ask where it's from. And it weighs almost nothing.",
        status: ReviewStatus.APPROVED,
      },
      {
        rating: 5,
        title: "Desk upgrade",
        comment: "My WFH setup finally feels put together. The finish is smooth and the paper feels substantial.",
        status: ReviewStatus.APPROVED,
      },
    ],
  },
  {
    productSlug: "mint-minimal-desk-organizer",
    reviews: [
      {
        rating: 5,
        title: "Calm vibes",
        comment: "The mint color is so soothing. It matches my plant-filled desk perfectly and keeps everything tidy.",
        status: ReviewStatus.APPROVED,
      },
      {
        rating: 4,
        title: "Compact but clever",
        comment: "Smaller than I pictured but organized so well. Great for a tidy, minimal workspace.",
        status: ReviewStatus.APPROVED,
      },
      {
        rating: 5,
        title: "Light and lovely",
        comment: "Incredibly light yet holds my laptop stand accessories with no wobble. Adorable packaging too.",
        status: ReviewStatus.PENDING,
      },
    ],
  },
  {
    productSlug: "botanical-floral-desk-organizer",
    reviews: [
      {
        rating: 5,
        title: "Spring on my desk",
        comment: "The floral print is delicate and beautiful — exactly like the photos. Every visitor compliments it.",
        status: ReviewStatus.APPROVED,
      },
    ],
  },
];

async function main() {
  console.log("Seeding DeskNest database...");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("customer123", 10);

  await prisma.user.upsert({
    where: { email: "admin@desknest.com" },
    update: { role: Role.ADMIN },
    create: {
      email: "admin@desknest.com",
      name: "DeskNest Admin",
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      email: "customer@example.com",
      name: "Ava Thompson",
      password: userPassword,
      role: Role.USER,
    },
  });

  await prisma.address.upsert({
    where: { id: "seed-address-1" },
    update: {},
    create: {
      id: "seed-address-1",
      userId: customer.id,
      label: "Home",
      fullName: "Ava Thompson",
      street: "88 Maple Avenue, Apt 4B",
      city: "Portland",
      state: "OR",
      zip: "97201",
      phone: "+1 555 010 2200",
    },
  });

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        tagline: p.tagline,
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        images: toJsonList(p.images),
        colors: toJsonList(p.colors),
        features: toJsonList(p.features),
        style: p.style,
        isFeatured: p.isFeatured ?? false,
        isNew: p.isNew ?? false,
        stock: p.stock ?? 100,
      },
      create: {
        name: p.name,
        slug: p.slug,
        tagline: p.tagline,
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        images: toJsonList(p.images),
        colors: toJsonList(p.colors),
        features: toJsonList(p.features),
        style: p.style,
        isFeatured: p.isFeatured ?? false,
        isNew: p.isNew ?? false,
        stock: p.stock ?? 100,
      },
    });
  }

  // Reviews
  const reviewerNames = [
    { name: "Sophia Bennett", email: "sophia@example.com" },
    { name: "Maya Chen", email: "maya@example.com" },
    { name: "Emma Laurent", email: "emma@example.com" },
    { name: "Olivia Park", email: "olivia@example.com" },
    { name: "Isabella Moore", email: "isabella@example.com" },
    { name: "Chloe Davis", email: "chloe@example.com" },
    { name: "Lily Nguyen", email: "lily@example.com" },
  ];

  const reviewerUsers = new Map<string, string>();
  for (const r of reviewerNames) {
    const user = await prisma.user.upsert({
      where: { email: r.email },
      update: {},
      create: {
        email: r.email,
        name: r.name,
        password: await bcrypt.hash("reviewer123", 10),
        role: Role.USER,
      },
    });
    reviewerUsers.set(r.name, user.id);
  }
  reviewerUsers.set("Ava Thompson", customer.id);

  let reviewIndex = 0;
  for (const group of reviewSeeds) {
    const product = await prisma.product.findUnique({ where: { slug: group.productSlug } });
    if (!product) continue;
    const productImages: string[] = JSON.parse(product.images);
    for (const r of group.reviews) {
      const names = Object.keys(Object.fromEntries(reviewerUsers));
      const reviewerName = names[reviewIndex % names.length];
      const reviewerId = reviewerUsers.get(reviewerName)!;
      reviewIndex += 1;
      const isVerified = reviewIndex % 2 === 0;
      const reviewImages =
        reviewIndex % 3 === 0
          ? productImages.slice(0, 2)
          : reviewIndex % 3 === 1
            ? [productImages[0]]
            : [productImages[Math.min(2, productImages.length - 1)]];
      await prisma.review.create({
        data: {
          rating: r.rating,
          title: r.title,
          comment: r.comment,
          status: r.status,
          isVerified,
          images: toJsonList(reviewImages),
          productId: product.id,
          userId: reviewerId,
        },
      });
    }
  }

  // Compute rating aggregates
  const productsAll = await prisma.product.findMany();
  for (const product of productsAll) {
    const reviews = await prisma.review.findMany({
      where: { productId: product.id, status: ReviewStatus.APPROVED },
    });
    const rating = reviews.length
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;
    await prisma.product.update({
      where: { id: product.id },
      data: { rating, reviewCount: reviews.length },
    });
  }

  // Demo orders for tracking
  const blush = await prisma.product.findUnique({
    where: { slug: "blush-multi-pocket-desk-organizer" },
  });
  const noir = await prisma.product.findUnique({ where: { slug: "modern-noir-desk-organizer" } });

  const shippingAddress = {
    fullName: "Ava Thompson",
    street: "88 Maple Avenue, Apt 4B",
    city: "Portland",
    state: "OR",
    zip: "97201",
    country: "United States",
    phone: "+1 555 010 2200",
  };

  const existingOrder = await prisma.order.findUnique({ where: { orderNumber: "DN-100234" } });
  if (!existingOrder && blush) {
    await prisma.order.create({
      data: {
        orderNumber: "DN-100234",
        userId: customer.id,
        email: "customer@example.com",
        subtotal: blush.price * 1,
        shipping: 600,
        total: blush.price + 600,
        status: OrderStatus.DELIVERED,
        shippingAddress,
        items: {
          create: [
            {
              productId: blush.id,
              name: blush.name,
              image: IMG.pink,
              color: "Pink Chic",
              price: blush.price,
              quantity: 1,
            },
          ],
        },
      },
    });
  }

  const existingOrder2 = await prisma.order.findUnique({ where: { orderNumber: "DN-100471" } });
  if (!existingOrder2 && noir) {
    await prisma.order.create({
      data: {
        orderNumber: "DN-100471",
        userId: customer.id,
        email: "customer@example.com",
        subtotal: noir.price * 2,
        shipping: 600,
        total: noir.price * 2 + 600,
        status: OrderStatus.SHIPPED,
        shippingAddress,
        items: {
          create: [
            {
              productId: noir.id,
              name: noir.name,
              image: IMG.black,
              color: "Modern Black",
              price: noir.price,
              quantity: 2,
            },
          ],
        },
      },
    });
  }

  console.log(`Admin user: admin@desknest.com / admin123`);
  console.log(`Customer user: customer@example.com / customer123`);
  console.log(`Demo order numbers: DN-100234 (Delivered), DN-100471 (Shipped)`);
  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
