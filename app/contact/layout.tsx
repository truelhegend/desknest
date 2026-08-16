import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the DeskNest team. Questions, styling advice, or order help — we reply within 24 hours.",
  openGraph: {
    title: "Contact DeskNest — We'd love to hear from you",
    description: "Questions, styling advice, or feedback — drop us a line.",
    type: "website",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
