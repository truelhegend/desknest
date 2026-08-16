import type { Order, OrderItem, Product, Review } from "@prisma/client";
import { parseStringList } from "./parse";
import type { OrderData, ProductData, ReviewData } from "@/types";

export function serializeProduct(product: Product): ProductData {
  return {
    ...product,
    images: parseStringList(product.images),
    colors: parseStringList(product.colors),
    features: parseStringList(product.features),
  };
}

export function serializeReview(review: Review): ReviewData {
  return {
    ...review,
    images: parseStringList(review.images),
  };
}

export function serializeOrder(
  order: Order & { items: (OrderItem & { product?: { slug: string } | null })[] }
): OrderData {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    email: order.email,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    currency: order.currency,
    status: order.status,
    shippingAddress: (order.shippingAddress as OrderData["shippingAddress"]) ?? null,
    createdAt: order.createdAt,
    items: order.items.map((item) => ({
      id: item.id,
      name: item.name,
      image: item.image,
      color: item.color,
      price: item.price,
      quantity: item.quantity,
      slug: item.product?.slug ?? null,
    })),
  };
}
