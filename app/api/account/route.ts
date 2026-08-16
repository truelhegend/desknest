import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeOrder } from "@/lib/db/serialize";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [profile, orders, addresses] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      select: { name: true, email: true, image: true },
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      include: { items: { include: { product: { select: { slug: true } } } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.address.findMany({ where: { userId: user.id }, orderBy: { label: "asc" } }),
  ]);

  return NextResponse.json({
    user: profile,
    orders: orders.map(serializeOrder),
    addresses,
  });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, image } = body as { name?: string; image?: string };

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: name?.trim() || undefined,
        image: image || undefined,
      },
      select: { name: true, email: true, image: true },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("[account] update error", error);
    return NextResponse.json({ error: "Could not update your profile." }, { status: 500 });
  }
}
