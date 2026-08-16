import { Resend } from "resend";
import { OrderConfirmationEmail } from "@/components/emails/order-confirmation";
import { ContactNotificationEmail } from "@/components/emails/contact-notification";
import type { OrderData } from "@/types";
import type { ReactElement } from "react";

export function resendEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY) && !process.env.RESEND_API_KEY!.startsWith("re_xxxxx");
}

function getResend(): Resend | null {
  if (!resendEnabled()) return null;
  return new Resend(process.env.RESEND_API_KEY!);
}

type SendOptions = {
  to: string;
  subject: string;
  react: ReactElement;
};

async function sendEmail({ to, subject, react }: SendOptions) {
  const resend = getResend();
  if (!resend) {
    console.log(`[Resend:demo] To ${to} — Subject: ${subject}`);
    return { id: `demo_${Date.now()}`, demo: true };
  }
  const { data, error } = await resend.emails.send({
    from: `DeskNest <no-reply@${process.env.RESEND_FROM_DOMAIN ?? "resend.dev"}>`,
    to,
    subject,
    react,
  });
  if (error) {
    console.error("[Resend] send failed", error);
    return { id: null, error };
  }
  return { id: data?.id, demo: false };
}

export async function sendOrderConfirmation(order: OrderData) {
  return sendEmail({
    to: order.email,
    subject: `Order ${order.orderNumber} confirmed — thank you for shopping with DeskNest`,
    react: OrderConfirmationEmail({ order }),
  });
}

export async function sendContactNotification({
  name,
  email,
  subject,
  message,
}: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  return sendEmail({
    to: process.env.CONTACT_NOTIFICATION_EMAIL ?? "hello@desknest.com",
    subject: `New contact form message: ${subject}`,
    react: ContactNotificationEmail({ name, email, subject, message }),
  });
}
