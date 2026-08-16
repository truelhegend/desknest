"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Mail, MapPin, MessageCircleQuestion, Phone } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const CONTACT_CHANNELS = [
  {
    icon: <Mail className="h-5 w-5" />,
    title: "Email us",
    text: "hello@desknest.com",
    sub: "We reply within 24 hours",
  },
  {
    icon: <MessageCircleQuestion className="h-5 w-5" />,
    title: "Order help",
    text: "Track your order",
    sub: "Use your order number + email",
  },
  {
    icon: <Phone className="h-5 w-5" />,
    title: "Call us",
    text: "+1 (555) 019-2026",
    sub: "Mon–Fri, 9am–5pm EST",
  },
  {
    icon: <MapPin className="h-5 w-5" />,
    title: "Visit the studio",
    text: "120 Blush Lane, Portland, OR",
    sub: "By appointment",
  },
];

export default function ContactPage() {
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      toast.success("Message sent! We'll get back to you soon.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Get in Touch"
        title="We'd love to hear from you"
        description="Questions, styling advice, or feedback — drop us a line and the DeskNest team will get right back to you."
      />

      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl">
          <Image
            src="/images/product-9.png"
            alt="DeskNest paper organizers on a styled workspace"
            width={1200}
            height={400}
            className="w-full object-cover"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8">
        {/* Channels */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {CONTACT_CHANNELS.map((channel) => (
            <div
              key={channel.title}
              className="flex items-start gap-4 rounded-2xl border bg-card p-5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-[hsl(var(--brand-gold))]">
                {channel.icon}
              </span>
              <div>
                <p className="font-display text-sm font-semibold">{channel.title}</p>
                <p className="mt-0.5 text-sm font-medium text-foreground">{channel.text}</p>
                <p className="text-xs text-muted-foreground">{channel.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="rounded-2xl border bg-card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold">Send us a message</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fields marked * are required.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full name *</Label>
              <Input
                id="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <Label htmlFor="subject">Subject *</Label>
            <Input
              id="subject"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Order help, styling advice…"
            />
          </div>

          <div className="mt-5 space-y-2">
            <Label htmlFor="message">Message *</Label>
            <Textarea
              id="message"
              required
              rows={6}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us what's on your mind…"
            />
          </div>

          <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto" disabled={sending}>
            {sending ? "Sending…" : "Send Message"}
          </Button>
        </form>
      </section>
    </>
  );
}
