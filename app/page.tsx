import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Feather,
  Leaf,
  LayoutGrid,
  Recycle,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { serializeProduct } from "@/lib/db/serialize";
import { PRODUCT_FEATURES, PRODUCT_STYLES } from "@/lib/constants";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/shared/rating-stars";

const STYLE_IMAGES: Record<string, string> = {
  "pink-chic": "/images/product-1.jfif",
  "modern-black": "/images/product-2.png",
  marble: "/images/product-3.jfif",
  floral: "/images/product-4.jfif",
  mint: "/images/product-5.jfif",
};

const FEATURE_ICONS: Record<string, React.ReactNode> = {
  Leaf: <Leaf className="h-6 w-6" />,
  LayoutGrid: <LayoutGrid className="h-6 w-6" />,
  Feather: <Feather className="h-6 w-6" />,
  Sparkles: <Sparkles className="h-6 w-6" />,
};

async function getHomeData() {
  const [featured, all] = await Promise.all([
    prisma.product.findMany({ where: { isFeatured: true }, take: 8, orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({ take: 50 }),
  ]);
  return {
    featured: featured.map(serializeProduct),
    all: all.map(serializeProduct),
  };
}

export default async function HomePage() {
  const { featured, all } = await getHomeData();

  const styleProducts = PRODUCT_STYLES.map((style) => ({
    ...style,
    products: all.filter((p) => p.style === style.value),
  })).filter((s) => s.products.length > 0);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-[hsl(var(--brand-pink-soft))]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[hsl(var(--brand-pink)/0.5)] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-white/60 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="relative z-10 animate-slide-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--brand-pink))] bg-white/70 px-4 py-1.5 text-xs font-semibold text-foreground backdrop-blur">
              <Leaf className="h-3.5 w-3.5 text-[hsl(var(--brand-gold))]" />
              Crafted from sustainable paper
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              A calm, beautiful desk,
              <span className="block text-[hsl(var(--brand-gold))]">made from paper.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              DeskNest organizers are lightweight, eco-friendly and unmistakably stylish — soft
              finishes, elegant gold accents, and room for everything your workday needs.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/shop">
                  Shop Organizers <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/about">Our Story</Link>
              </Button>
            </div>
            <div className="mt-10 flex items-center gap-8">
              <div>
                <p className="font-display text-2xl font-semibold">4.9</p>
                <RatingStars rating={4.9} size={14} />
              </div>
              <div className="h-10 w-px bg-border" />
              <div>
                <p className="font-display text-2xl font-semibold">12k+</p>
                <p className="text-xs text-muted-foreground">Desks organized</p>
              </div>
              <div className="hidden h-10 w-px bg-border sm:block" />
              <div className="hidden sm:block">
                <p className="font-display text-2xl font-semibold">100%</p>
                <p className="text-xs text-muted-foreground">Recyclable paper</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative">
              <div className="absolute -inset-4 rounded-[2.5rem] bg-white/50 blur-xl" />
              <Image
                src="/images/hero-chatgpt.png"
                alt="DeskNest pink multi-compartment paper desk organizer with gold edges"
                width={800}
                height={800}
                priority
                className="relative w-full rounded-[2.5rem] shadow-2xl shadow-[hsl(var(--brand-pink)/0.3)]"
              />
              <div className="absolute -left-4 top-8 hidden rounded-2xl border bg-white/90 px-4 py-3 shadow-lg backdrop-blur sm:block">
                <p className="flex items-center gap-2 text-xs font-semibold">
                  <Leaf className="h-4 w-4 text-emerald-500" /> Eco-friendly
                </p>
                <p className="text-[11px] text-muted-foreground">Sustainably sourced paper</p>
              </div>
              <div className="absolute -right-3 bottom-10 hidden rounded-2xl border bg-white/90 px-4 py-3 shadow-lg backdrop-blur sm:block">
                <p className="flex items-center gap-2 text-xs font-semibold">
                  <Feather className="h-4 w-4 text-[hsl(var(--brand-gold))]" /> Featherlight
                </p>
                <p className="text-[11px] text-muted-foreground">Carry it anywhere</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-b bg-background">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            { icon: <Truck className="h-5 w-5" />, title: "Free shipping over $50", sub: "On all US orders" },
            { icon: <Recycle className="h-5 w-5" />, title: "100% recyclable", sub: "Kind to the planet" },
            { icon: <ShieldCheck className="h-5 w-5" />, title: "30-day returns", sub: "No-questions asked" },
            { icon: <Sparkles className="h-5 w-5" />, title: "Premium quality", sub: "Gold-accented finishes" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-[hsl(var(--brand-gold))]">
                {item.icon}
              </span>
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Why DeskNest"
          title="Thoughtfully designed. Beautifully made."
          description="Every organizer is engineered from high-quality paper to be lightweight, sustainable and stunning — proof that organization can be a pleasure."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCT_FEATURES.map((feature, i) => (
            <div
              key={feature.title}
              className="group overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-[hsl(var(--brand-pink)/0.2)]"
            >
              <div className="relative h-40 overflow-hidden">
                <Image
                  src={["/images/product-1.jfif", "/images/product-2.png", "/images/product-3.jfif", "/images/product-4.jfif"][i]}
                  alt={feature.title}
                  width={400}
                  height={160}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[hsl(var(--brand-gold))]">
                  {FEATURE_ICONS[feature.icon]}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SHOP BY STYLE */}
      <section className="bg-[hsl(var(--brand-pink-soft))] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Shop by Style"
            title="Find your perfect style"
            description="Five signature looks — from calm blush to striking noir — each with the same premium paper craftsmanship."
          />
          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-5">
            {styleProducts.map((style) => (
              <Link
                key={style.value}
                href={`/shop?style=${style.value}`}
                className="group relative overflow-hidden rounded-2xl border bg-background text-center transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="aspect-square overflow-hidden">
                  <Image
                    src={STYLE_IMAGES[style.value] ?? "/images/product-1.jfif"}
                    alt={style.label}
                    width={400}
                    height={400}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="p-4">
                  <p className="text-sm font-semibold">{style.label}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {style.products.length} {style.products.length === 1 ? "organizer" : "organizers"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            align="left"
            eyebrow="Bestsellers"
            title="Loved by organized people"
          />
          <Button asChild variant="outline" className="mb-1">
            <Link href="/shop">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* CRAFT / ECO STORY */}
      <section className="border-y bg-[hsl(var(--brand-cream))]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative order-2 lg:order-1">
            <Image
              src="/images/product-6.jfif"
              alt="A tidy desk styled with a DeskNest paper organizer, coffee and plant"
              width={800}
              height={540}
              className="w-full rounded-3xl shadow-xl"
            />
            <div className="absolute -bottom-5 -right-5 hidden rounded-2xl border bg-white/95 px-5 py-4 shadow-lg sm:block">
              <p className="font-display text-2xl font-semibold text-[hsl(var(--brand-gold))]">98%</p>
              <p className="text-xs text-muted-foreground">of customers recommend DeskNest</p>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--brand-gold))]">
              Made with care
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Paper, but make it premium.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              We started DeskNest because we believe a beautiful desk shouldn&apos;t cost the earth. Each
              organizer is folded from dense, recycled paper, finished with soft-touch coatings and
              elegant gold detailing — strong enough for daily life, light enough to carry anywhere.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Dense double-wall construction that really lasts",
                "Soft-touch finish that's a joy to use every day",
                "Flat-pack friendly — recyclable, biodegradable packaging",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--brand-pink))] text-[hsl(var(--foreground))]">
                    <Sparkles className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex gap-3">
              <Button asChild>
                <Link href="/about">Read Our Story</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT GALLERY */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Collection"
          title="Every color, every shape"
          description="From soft blush to bold noir, explore the full range of DeskNest organizers — each one crafted from premium paper with elegant gold accents."
        />
        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {[
            { src: "/images/product-1.jfif", alt: "DeskNest organizer in blush pink" },
            { src: "/images/product-2.png", alt: "DeskNest organizer in modern black" },
            { src: "/images/product-3.jfif", alt: "DeskNest organizer in marble finish" },
            { src: "/images/product-4.jfif", alt: "DeskNest organizer in floral pattern" },
            { src: "/images/product-5.jfif", alt: "DeskNest organizer in mint green" },
            { src: "/images/product-6.jfif", alt: "DeskNest organizer lifestyle shot" },
            { src: "/images/product-7.png", alt: "DeskNest organizer detail view" },
            { src: "/images/product-8.jfif", alt: "DeskNest organizer workspace styling" },
          ].map((img) => (
            <div
              key={img.src}
              className="group relative overflow-hidden rounded-2xl border bg-background transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="aspect-square overflow-hidden">
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={400}
                  height={400}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Customer Love"
          title="Hear from your future desk-mates"
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              quote:
                "The blush organizer is even prettier in person. My desk finally feels like a place I want to work.",
              name: "Sophia B.",
              product: "Blush Multi-Pocket Organizer",
              avatar: "/images/product-1.jfif",
            },
            {
              quote:
                "Light as a feather but surprisingly sturdy. The gold edges are the perfect finishing touch.",
              name: "Maya C.",
              product: "Marble Elegance Organizer",
              avatar: "/images/product-3.jfif",
            },
            {
              quote:
                "I love that it's made from recycled paper. It looks expensive and costs the earth nothing.",
              name: "Emma L.",
              product: "Mint Minimal Organizer",
              avatar: "/images/product-5.jfif",
            },
          ].map((t) => (
            <figure
              key={t.name}
              className="flex flex-col rounded-2xl border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <RatingStars rating={5} size={15} />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground">

                &ldquo;{t.quote}&rdquo;

              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t pt-4">
                <div className="h-10 w-10 overflow-hidden rounded-full border bg-secondary">
                  <Image
                    src={t.avatar}
                    alt={t.name}
                    width={40}
                    height={40}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">Verified buyer · {t.product}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-16 text-center text-primary-foreground">
          <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Give your desk a beautiful nest.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/80">
            Join thousands of tidy, happy desks. Free shipping on orders over $50, and a 30-day
            happiness guarantee.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="pink" className="text-foreground">
              <Link href="/shop">Shop the Collection</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
