import type { OrderStatus, ReviewStatus, Role } from "@prisma/client";

export type ProductData = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  images: string[];
  colors: string[];
  features: string[];
  style: string;
  category: string;
  stock: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isNew: boolean;
  createdAt: Date;
};

export type ReviewData = {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  images: string[];
  status: ReviewStatus;
  isVerified: boolean;
  createdAt: Date;
  productId: string;
  userId: string;
  user?: { name: string | null; image: string | null } | null;
};

export type AddressData = {
  fullName: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
};

export type OrderItemData = {
  id: string;
  name: string;
  image: string | null;
  color: string | null;
  price: number;
  quantity: number;
  slug?: string | null;
};

export type OrderData = {
  id: string;
  orderNumber: string;
  email: string;
  subtotal: number;
  shipping: number;
  total: number;
  currency: string;
  status: OrderStatus;
  shippingAddress: AddressData | null;
  createdAt: Date;
  items: OrderItemData[];
};

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: Role;
};
