import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { serializeOrder } from "@/lib/db/serialize";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("session_id");
    const orderId = searchParams.get("orderId");

    let order = null;
    if (sessionId) {
      order = await prisma.order.findFirst({
        where: { stripeSessionId: sessionId },
        include: { items: { include: { product: { select: { slug: true } } } } },
      });
    }
    if (!order && orderId) {
      order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { items: { include: { product: { select: { slug: true } } } } },
      });
    }

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json(serializeOrder(order));
  } catch (error) {
    console.error("[checkout/order] error", error);
    return NextResponse.json({ error: "Could not load your order." }, { status: 500 });
  }
}
