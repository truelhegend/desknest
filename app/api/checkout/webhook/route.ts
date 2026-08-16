import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db/prisma";
import { serializeOrder } from "@/lib/db/serialize";
import { sendOrderConfirmation } from "@/lib/resend";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secret || secret.startsWith("whsec_xxxxx") || !signature) {
    // No webhook configured — nothing to verify.
    return NextResponse.json({ received: true });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "");
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch (err) {
    console.error("[webhook] signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;

    if (orderId) {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { items: { include: { product: { select: { slug: true } } } } },
      });

      if (order) {
        await prisma.order.update({
          where: { id: orderId },
          data: { status: "CONFIRMED", paymentIntent: session.payment_intent as string },
        });

        await prisma.orderItem.findMany({ where: { orderId } }).then(async (items) => {
          for (const item of items) {
            if (item.productId) {
              await prisma.product.update({
                where: { id: item.productId },
                data: { stock: { decrement: item.quantity } },
              });
            }
          }
        });

        const freshOrder = await prisma.order.findUnique({
          where: { id: orderId },
          include: { items: { include: { product: { select: { slug: true } } } } },
        });
        if (freshOrder) {
          await sendOrderConfirmation(serializeOrder(freshOrder));
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
