import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeReview } from "@/lib/db/serialize";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const productId = searchParams.get("productId") ?? undefined;

  const where: { status?: string; productId?: string } = {};
  if (status && status !== "ALL") where.status = status;
  if (productId) where.productId = productId;

  const reviews = await prisma.review.findMany({
    where: where as { status?: "PENDING" | "APPROVED" | "REJECTED" | undefined; productId?: string },
    include: {
      user: { select: { name: true, image: true } },
      product: { select: { name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  const flat = reviews.map((r) => ({
    ...serializeReview(r),
    productName: r.product.name,
    productSlug: r.product.slug,
  }));

  return NextResponse.json(flat);
}
