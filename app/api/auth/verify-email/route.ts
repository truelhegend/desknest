import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db/prisma";
import { resendEnabled } from "@/lib/resend";
import { Resend } from "resend";
import { VerifyEmail } from "@/components/emails/verify-email";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
      return NextResponse.json({ message: "If an account exists, a verification link has been sent." });
    }

    if (user.emailVerified) {
      return NextResponse.json({ message: "Email is already verified." });
    }

    await prisma.verificationToken.deleteMany({ where: { identifier: normalizedEmail } });

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await prisma.verificationToken.create({
      data: { identifier: normalizedEmail, token, expires },
    });

    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const verifyUrl = `${baseUrl}/verify-email?token=${token}`;

    if (resendEnabled()) {
      const resend = new Resend(process.env.RESEND_API_KEY!);
      await resend.emails.send({
        from: `DeskNest <no-reply@${process.env.RESEND_FROM_DOMAIN ?? "resend.dev"}>`,
        to: normalizedEmail,
        subject: "Verify your DeskNest email",
        react: VerifyEmail({ name: user.name ?? "there", verifyUrl }),
      });
    } else {
      console.log(`[Verify:demo] URL: ${verifyUrl}`);
    }

    return NextResponse.json({ message: "Verification email sent." });
  } catch (error) {
    console.error("[verify-email] error", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
