import { NextResponse } from "next/server";
import { stripeEnabled } from "@/lib/stripe";
import { resendEnabled } from "@/lib/resend";

export async function GET() {
  return NextResponse.json({
    uploadthing: Boolean(process.env.UPLOADTHING_TOKEN),
    stripe: stripeEnabled(),
    resend: resendEnabled(),
    uploadthingAppId: process.env.UPLOADTHING_APP_ID ?? "",
  });
}
