import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { serializeOrder } from "@/lib/db/serialize";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderNumber, email } = body as { orderNumber?: string; email?: string };

    if (!orderNumber || !email) {
      return NextResponse.json(
        { error: "Please provide both your order number and email." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber: orderNumber.trim().toUpperCase() },
      include: { items: { include: { product: { select: { slug: true } } } } },
    });

    if (!order || order.email.toLowerCase() !== email.trim().toLowerCase()) {
      return NextResponse.json(
        { error: "No order found matching that order number and email." },
        { status: 404 }
      );
    }

    return NextResponse.json(serializeOrder(order));
  } catch (error) {
    console.error("[track-order] error", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
