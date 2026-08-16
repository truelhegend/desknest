export const BRAND = {
  name: "DeskNest",
  tagline: "Stylish Paper Desk Organizers",
  description:
    "Beautifully crafted paper desk organizers that keep your workspace calm, organized, and perfectly on-brand.",
  email: "hello@desknest.com",
  supportEmail: "support@desknest.com",
  phone: "+1 (555) 012-3456",
  address: "128 Craft Lane, Portland, OR 97201",
};

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "About Us", href: "/about" },
  { label: "Reviews", href: "/reviews" },
  { label: "Contact", href: "/contact" },
];

export const PRODUCT_STYLES = [
  { label: "Modern Black", value: "modern-black" },
  { label: "Marble Elegance", value: "marble" },
  { label: "Pink Chic", value: "pink-chic" },
  { label: "Floral Style", value: "floral" },
  { label: "Mint Fresh", value: "mint" },
] as const;

export const PRODUCT_FEATURES = [
  {
    title: "Eco-Friendly Paper",
    description: "Sustainably made from high-quality recycled paper.",
    icon: "Leaf",
  },
  {
    title: "Multi Compartments",
    description: "Different sections for all your desk essentials.",
    icon: "LayoutGrid",
  },
  {
    title: "Lightweight & Portable",
    description: "Easy to carry anywhere your work takes you.",
    icon: "Feather",
  },
  {
    title: "Stylish Design",
    description: "Soft finishes with elegant gold accents.",
    icon: "Sparkles",
  },
] as const;

export const ORDER_STATUS_FLOW: { key: OrderStatusFlowKey; label: string; description: string }[] = [
  { key: "PROCESSING", label: "Processing", description: "We received your order and are preparing your items." },
  { key: "CONFIRMED", label: "Confirmed", description: "Your order is confirmed and being carefully packed." },
  { key: "SHIPPED", label: "Shipped", description: "Your order has left our studio and is on its way." },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", description: "Your order is with the courier, ready to arrive." },
  { key: "DELIVERED", label: "Delivered", description: "Your order has arrived. Enjoy your new organizer!" },
] as const;

export type OrderStatusFlowKey =
  | "PROCESSING"
  | "CONFIRMED"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED";

export const SHIPPING_FLAT_RATE = 600; // cents

export const FREE_SHIPPING_THRESHOLD = 5000; // cents

export const UPLOADTHING_LIMITS = {
  imageCount: 3,
  maxFileSizeMB: 4,
  acceptedTypes: ["image/png", "image/jpeg", "image/webp", "image/gif"] as string[],
};
