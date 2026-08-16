import { NextResponse } from "next/server";
import { ReviewStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  return null;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  const body = await request.json();
  const { status } = body as { status?: ReviewStatus };

  if (!status || !Object.values(ReviewStatus).includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const review = await prisma.review.update({
    where: { id },
    data: { status },
    include: { user: { select: { name: true, image: true } } },
  });

  if (status === ReviewStatus.APPROVED) {
    await refreshProductRating(review.productId);
  }

  return NextResponse.json(review);
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  await prisma.review.delete({ where: { id } });
  await refreshProductRating(review.productId);

  return NextResponse.json({ ok: true });
}

async function refreshProductRating(productId: string) {
  const approved = await prisma.review.findMany({
    where: { productId, status: ReviewStatus.APPROVED },
  });
  const rating = approved.length
    ? approved.reduce((sum, r) => sum + r.rating, 0) / approved.length
    : 0;
  await prisma.product.update({
    where: { id: productId },
    data: { rating, reviewCount: approved.length },
  });
}
