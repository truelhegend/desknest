import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db/prisma";
import { resendEnabled } from "@/lib/resend";
import { Resend } from "resend";
import { PasswordResetEmail } from "@/components/emails/password-reset";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    const message = "If an account exists with that email, a password reset link has been sent.";

    if (!user) {
      return NextResponse.json({ message });
    }

    await prisma.verificationToken.deleteMany({ where: { identifier: `reset:${normalizedEmail}` } });

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.verificationToken.create({
      data: { identifier: `reset:${normalizedEmail}`, token, expires },
    });

    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const resetUrl = `${baseUrl}/reset-password?token=${token}`;

    if (resendEnabled()) {
      const resend = new Resend(process.env.RESEND_API_KEY!);
      await resend.emails.send({
        from: `DeskNest <no-reply@${process.env.RESEND_FROM_DOMAIN ?? "resend.dev"}>`,
        to: normalizedEmail,
        subject: "Reset your DeskNest password",
        react: PasswordResetEmail({ name: user.name ?? "there", resetUrl }),
      });
    } else {
      console.log(`[Reset:demo] URL: ${resetUrl}`);
    }

    return NextResponse.json({ message });
  } catch (error) {
    console.error("[forgot-password] error", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
