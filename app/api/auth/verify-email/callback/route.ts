import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/login?error=invalid-token", process.env.NEXTAUTH_URL || "http://localhost:3000"));
  }

  const record = await prisma.verificationToken.findUnique({ where: { token } });

  if (!record || record.expires < new Date()) {
    return NextResponse.redirect(new URL("/login?error=token-expired", process.env.NEXTAUTH_URL || "http://localhost:3000"));
  }

  const user = await prisma.user.findUnique({ where: { email: record.identifier } });
  if (user) {
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() },
    });
  }

  await prisma.verificationToken.delete({ where: { token } });

  return NextResponse.redirect(new URL("/login?verified=true", process.env.NEXTAUTH_URL || "http://localhost:3000"));
}
