import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeProduct } from "@/lib/db/serialize";
import { slugify } from "@/lib/utils";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(products.map(serializeProduct));
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { name, tagline, description, price, compareAtPrice, images, colors, features, style, category, stock, isFeatured, isNew } = body;

    if (!name || !description || !price || !style) {
      return NextResponse.json({ error: "Name, description, price, and style are required." }, { status: 400 });
    }

    let slug = slugify(name);
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        tagline: tagline || null,
        description,
        price: Math.round(Number(price) * 100),
        compareAtPrice: compareAtPrice ? Math.round(Number(compareAtPrice) * 100) : null,
        images: JSON.stringify(images ?? []),
        colors: JSON.stringify(colors ?? []),
        features: JSON.stringify(features ?? []),
        style,
        category: category || "Desk Organizer",
        stock: Number(stock) || 100,
        isFeatured: Boolean(isFeatured),
        isNew: Boolean(isNew),
      },
    });

    return NextResponse.json(serializeProduct(product), { status: 201 });
  } catch (error) {
    console.error("[admin/products] create error", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
