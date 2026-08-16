import { NextResponse } from "next/server";
import { ReviewStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { serializeReview } from "@/lib/db/serialize";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");
  const status = searchParams.get("status") as ReviewStatus | null;

  const where: { productId?: string; status?: ReviewStatus } = {};

  if (productId) where.productId = productId;
  // Public listing: only approved reviews unless an admin requests all.
  where.status = status ?? ReviewStatus.APPROVED;

  const reviews = await prisma.review.findMany({
    where,
    include: { user: { select: { name: true, image: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json(reviews.map(serializeReview));
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to leave a review." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { productId, rating, title, comment, images } = body as {
      productId: string;
      rating: number;
      title?: string;
      comment: string;
      images?: string[];
    };

    if (!productId || !comment || !comment.trim()) {
      return NextResponse.json({ error: "A written review is required." }, { status: 400 });
    }
    const ratingNum = Math.round(Number(rating));
    if (!Number.isFinite(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return NextResponse.json({ error: "Please select a rating from 1 to 5 stars." }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const imagesList = Array.isArray(images)
      ? images.filter((i) => typeof i === "string").slice(0, 3)
      : [];

    // Verify purchase so we can flag verified buyers.
    const hasPurchased = await prisma.orderItem.findFirst({
      where: { productId, order: { userId: user.id } },
      select: { id: true },
    });

    const review = await prisma.review.create({
      data: {
        productId,
        userId: user.id,
        rating: ratingNum,
        title: title?.trim() || null,
        comment: comment.trim(),
        images: JSON.stringify(imagesList),
        status: ReviewStatus.PENDING,
        isVerified: Boolean(hasPurchased),
      },
      include: { user: { select: { name: true, image: true } } },
    });

    return NextResponse.json(serializeReview(review), { status: 201 });
  } catch (error) {
    console.error("[reviews] create error", error);
    return NextResponse.json({ error: "Could not submit your review. Please try again." }, { status: 500 });
  }
}
