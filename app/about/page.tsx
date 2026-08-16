import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Award, HeartHandshake, Leaf, Recycle } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how DeskNest creates eco-friendly paper desk organizers that are lightweight, sustainable and beautifully designed.",
  openGraph: {
    title: "About DeskNest — Beautiful desks, kind to the planet",
    description:
      "DeskNest makes paper desk organizers that are lightweight, sustainable and unmistakably stylish.",
    type: "website",
  },
};

const VALUES = [
  {
    icon: <Leaf className="h-6 w-6" />,
    title: "Eco-first by design",
    text: "Every organizer is made from high-quality, recycled paper that can be recycled again at the end of its long life.",
  },
  {
    icon: <Recycle className="h-6 w-6" />,
    title: "Plastic-free packaging",
    text: "Orders ship in recyclable paper mailers with no plastic in sight — because beautiful packaging shouldn't cost the earth.",
  },
  {
    icon: <Award className="h-6 w-6" />,
    title: "Quality you can feel",
    text: "Dense, double-wall construction and soft-touch finishes mean our organizers feel as premium as they look.",
  },
  {
    icon: <HeartHandshake className="h-6 w-6" />,
    title: "Made for your desk",
    text: "We obsess over compartments, proportions and gold detailing so every small thing finds its perfect place.",
  },
];

const TIMELINE = [
  { year: "2022", title: "The desk epiphany", text: "Our founder's desk was a mess of plastic trays. The fix? A beautiful organizer made from paper." },
  { year: "2023", title: "DeskNest is born", text: "The first blush organizer launches and sells out in 48 hours. We've been crafting ever since." },
  { year: "2024", title: "Growing the flock", text: "Five signature styles, 12,000+ desks organized, and a community of tidy, happy humans." },
  { year: "2026", title: "Sustainability at scale", text: "100% recycled paper sourcing, plastic-free shipping, and a take-back program for retired organizers." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our Story"
        title="Beautiful desks, kind to the planet"
        description="DeskNest makes paper desk organizers that are lightweight, sustainable and unmistakably stylish. Here's how it all began."
      />

      {/* Story */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="relative">
          <Image
            src="/images/product-7.png"
            alt="DeskNest paper organizer styled on a tidy desk"
            width={800}
            height={540}
            className="w-full rounded-3xl shadow-xl"
          />
          <div className="absolute -bottom-5 left-6 rounded-2xl border bg-white/95 px-5 py-4 shadow-lg">
            <p className="font-display text-2xl font-semibold text-[hsl(var(--brand-gold))]">12k+</p>
            <p className="text-xs text-muted-foreground">desks organized & counting</p>
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--brand-gold))]">
            From a messy desk
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Why paper? Because paper is a superpower.
          </h2>
          <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>
              We believe your desk should feel calm, inspiring and <em>yours</em>. But for too long,
              desk organization meant bulky, cold plastic. So we set out to build something different:
              organizers made from high-quality paper that are featherlight, surprisingly sturdy, and
              beautiful enough to be the centerpiece of your workspace.
            </p>
            <p>
              Today, DeskNest organizers are folded, finished and checked by hand in our small studio.
              Every gold edge, every compartment, every soft-pink finish is a small act of care — for
              your desk, and for the planet.
            </p>
            <p>
              Join thousands of tidy humans who traded plastic trays for something prettier.
            </p>
          </div>
          <div className="mt-8 flex gap-3">
            <Button asChild>
              <Link href="/shop">Shop the Collection</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/reviews">Read Reviews</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-[hsl(var(--brand-pink-soft))] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What we stand for"
            title="Our promises to you"
            description="Four things we never compromise on, no matter how small the organizer."
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <div
                key={value.title}
                className="rounded-2xl border bg-card p-6 text-center transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-[hsl(var(--brand-gold))]">
                  {value.icon}
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="The journey" title="How DeskNest came to be" />
        <div className="mt-12 space-y-8">
          {TIMELINE.map((item, i) => (
            <div key={item.year} className="relative flex gap-6">
              <div className="flex flex-col items-center">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[hsl(var(--brand-pink))] bg-background font-display text-sm font-semibold text-[hsl(var(--brand-gold))]">
                  {item.year}
                </span>
                {i < TIMELINE.length - 1 && <span className="mt-2 w-px flex-1 bg-border" />}
              </div>
              <div className="pb-2">
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Workspace image */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl">
          <Image
            src="/images/product-8.jfif"
            alt="A calm workspace styled with DeskNest paper organizers"
            width={1200}
            height={700}
            className="w-full object-cover"
          />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6 rounded-3xl border bg-card px-6 py-14 text-center">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl border bg-secondary">
            <Image
              src="/images/product-10.png"
              alt="DeskNest organizer"
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            Ready to meet your new desk mate?
          </h2>
          <p className="max-w-lg text-muted-foreground">
            Free shipping over $50, a 30-day happiness guarantee, and organizers that weigh less than
            your morning coffee.
          </p>
          <Button asChild size="lg">
            <Link href="/shop">Shop Organizers</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
