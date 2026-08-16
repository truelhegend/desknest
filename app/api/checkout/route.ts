import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { parseStringList } from "@/lib/db/parse";
import { generateOrderNumber } from "@/lib/order";
import { getStripe } from "@/lib/stripe";
import { getCurrentUser } from "@/lib/auth";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT_RATE } from "@/lib/constants";
import type { CartItem } from "@/lib/store/cart-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, email, shippingAddress } = body as {
      items: CartItem[];
      email?: string;
      shippingAddress?: {
        fullName: string;
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
        phone?: string;
      };
    };

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }
    if (!shippingAddress?.fullName || !shippingAddress.street || !shippingAddress.city) {
      return NextResponse.json({ error: "Please provide a complete shipping address." }, { status: 400 });
    }

    const productIds = items.map((i) => i.id);
    const dbProducts = await prisma.product.findMany({ where: { id: { in: productIds } } });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = productMap.get(item.id);
      if (!product) {
        return NextResponse.json(
          { error: `"${item.name}" is no longer available.` },
          { status: 400 }
        );
      }
      if (item.quantity > product.stock) {
        return NextResponse.json(
          { error: `Only ${product.stock} of "${product.name}" are in stock.` },
          { status: 400 }
        );
      }
      subtotal += product.price * item.quantity;
      orderItems.push({
        productId: product.id,
        name: product.name,
        image: parseStringList(product.images)[0] ?? null,
        color: item.color ?? null,
        price: product.price,
        quantity: item.quantity,
      });
    }

    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_RATE;
    const total = subtotal + shipping;

    const orderNumber = generateOrderNumber();
    const normalizedEmail = (email ?? "").toLowerCase();

    const session = await getCurrentUser();

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: session?.id ?? null,
        email: normalizedEmail,
        subtotal,
        shipping,
        total,
        shippingAddress,
        items: { create: orderItems },
      },
      include: { items: { include: { product: { select: { slug: true } } } } },
    });

    const stripe = getStripe();

    // --- Stripe checkout (real mode) ---
    if (stripe) {
      const lineItems = orderItems.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          product_data: {
            name: item.name,
            images: item.image ? [`https://desknest.local${item.image}`] : undefined,
          },
          unit_amount: item.price,
        },
      }));

      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "usd",
          product_data: {
            name: shipping === 0 ? "Free Standard Shipping" : "Standard Shipping",
            images: undefined,
          },
          unit_amount: shipping,
        },
      });

      const checkoutSession = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: normalizedEmail || undefined,
        line_items: lineItems,
        client_reference_id: order.id,
        shipping_address_collection: { allowed_countries: ["US", "CA", "GB", "AU", "DE", "FR"] },
        metadata: { orderId: order.id, orderNumber },
        success_url: `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/checkout/success?session_id={CHECKOUT_SESSION_ID}&orderId=${order.id}`,
        cancel_url: `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/checkout?cancelled=1`,
      });

      await prisma.order.update({
        where: { id: order.id },
        data: { stripeSessionId: checkoutSession.id, paymentIntent: null },
      });

      return NextResponse.json({ url: checkoutSession.url, demo: false });
    }

    // --- Demo mode (no Stripe keys configured) ---
    return NextResponse.json({
      url: null,
      demo: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
    });
  } catch (error) {
    console.error("[checkout] error", error);
    return NextResponse.json({ error: "Checkout failed. Please try again." }, { status: 500 });
  }
}
