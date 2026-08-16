import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeProduct } from "@/lib/db/serialize";
import { slugify } from "@/lib/utils";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json(serializeProduct(product));
}

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const body = await request.json();
    const { name, tagline, description, price, compareAtPrice, images, colors, features, style, category, stock, isFeatured, isNew } = body;

    let slug = existing.slug;
    if (name && name !== existing.name) {
      slug = slugify(name);
      const slugExists = await prisma.product.findFirst({ where: { slug, id: { not: id } } });
      if (slugExists) slug = `${slug}-${Date.now()}`;
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name && { name }),
        slug,
        ...(tagline !== undefined && { tagline: tagline || null }),
        ...(description && { description }),
        ...(price !== undefined && { price: Math.round(Number(price) * 100) }),
        ...(compareAtPrice !== undefined && { compareAtPrice: compareAtPrice ? Math.round(Number(compareAtPrice) * 100) : null }),
        ...(images !== undefined && { images: JSON.stringify(images) }),
        ...(colors !== undefined && { colors: JSON.stringify(colors) }),
        ...(features !== undefined && { features: JSON.stringify(features) }),
        ...(style && { style }),
        ...(category !== undefined && { category }),
        ...(stock !== undefined && { stock: Number(stock) }),
        ...(isFeatured !== undefined && { isFeatured: Boolean(isFeatured) }),
        ...(isNew !== undefined && { isNew: Boolean(isNew) }),
      },
    });

    return NextResponse.json(serializeProduct(product));
  } catch (error) {
    console.error("[admin/products] update error", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
