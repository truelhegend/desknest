import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { serializeProduct } from "@/lib/db/serialize";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get("ids");

  if (idsParam) {
    const ids = idsParam.split(",").filter(Boolean);
    if (ids.length === 0) return NextResponse.json([]);
    const products = await prisma.product.findMany({ where: { id: { in: ids } } });
    return NextResponse.json(products.map(serializeProduct));
  }

  const q = searchParams.get("q")?.trim();
  const style = searchParams.get("style");
  const sort = searchParams.get("sort");
  const limit = Number(searchParams.get("limit") ?? "20");
  const featured = searchParams.get("featured") === "true";

  const where: { OR?: { name?: { contains: string }; description?: { contains: string }; colors?: { contains: string }; style?: { contains: string } }[]; style?: string; isFeatured?: boolean } = {};

  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
      { colors: { contains: q } },
      { style: { contains: q } },
    ];
  }
  if (style) where.style = style;
  if (featured) where.isFeatured = true;

  const orderBy: Record<string, "asc" | "desc"> =
    sort === "price-asc"
      ? { price: "asc" }
      : sort === "price-desc"
        ? { price: "desc" }
        : sort === "rating"
          ? { rating: "desc" }
          : { createdAt: "desc" };

  const products = await prisma.product.findMany({ where, orderBy, take: limit });
  return NextResponse.json(products.map(serializeProduct));
}
