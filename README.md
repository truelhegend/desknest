# DeskNest — Stylish Paper Desk Organizers

A complete e-commerce storefront for DeskNest, an eco-friendly brand of premium paper desk organizers. Built with Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Prisma + SQLite, NextAuth, Stripe, Resend, Uploadthing and Zustand.

## Features

- **Storefront**: Home, shop with style filters + search + sort, product detail pages (magnifier gallery, color picker, buy box, reviews), compare (max 4) and wishlist bars.
- **Checkout**: Guest checkout, shipping address + free-shipping-over-$50 logic. Uses Stripe Checkout when keys are configured, otherwise runs in **demo mode** (order created locally, email logged to console).
- **Auth**: Register / login with email + password (NextAuth credentials, JWT sessions). Admin role gates the review moderation dashboard.
- **Reviews**: Customers can review purchased products with photos (Uploadthing, or data-URL fallback). Admins approve / reject / delete.
- **Order tracking**: Look up any order by order number + email with a visual status stepper.
- **Account**: Profile editing, saved addresses, order history.
- **Emails**: Order confirmation and contact-form notifications via Resend (demo fallback logs to console).
- **Brand**: Soft white / blush pink + gold theme, Fraunces + Manrope fonts, SVG product imagery.

## Tech Stack

| Area      | Choice                                        |
| --------- | --------------------------------------------- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling   | Tailwind CSS v4, shadcn/ui-style components   |
| Database  | Prisma + SQLite (`file:./dev.db`)             |
| Auth      | NextAuth 4 (JWT, credentials provider)        |
| Payments  | Stripe Checkout (test mode)                   |
| Email     | Resend (`@react-email/components`)            |
| Uploads   | Uploadthing                                   |
| State     | Zustand (cart, wishlist, comparison, UI)      |

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your env file (already present as `.env` for local dev):

   ```bash
   cp .env.example .env
   ```

   Leave Stripe / Resend / Uploadthing keys blank to run in demo mode.

3. Set up the database and seed data:

   ```bash
   npm run db:setup
   ```

   Seeded demo accounts:

   | Role  | Email                  | Password      |
   | ----- | ---------------------- | ------------- |
   | Admin | `admin@desknest.com`   | `admin123`    |
   | User  | `customer@example.com` | `customer123` |

   Demo order numbers for tracking: `DN-100234` (Delivered), `DN-100471` (Shipped) — both under `customer@example.com`.

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000

## Scripts

| Script          | Description                                    |
| --------------- | ---------------------------------------------- |
| `npm run dev`   | Start the Next.js dev server                   |
| `npm run build` | Production build (includes type + lint checks) |
| `npm run start` | Start the production server                    |
| `npm run lint`  | Run ESLint                                     |
| `npm run db:push` | Push the Prisma schema to the database       |
| `npm run db:seed` | Seed products, users, reviews and orders     |
| `npm run db:setup` | Generate client, push schema, seed           |

## Demo Mode

When `STRIPE_SECRET_KEY`, `RESEND_API_KEY` and `UPLOADTHING_TOKEN` are left as the `.env` placeholders, the app automatically degrades to demo behavior:

- **Checkout**: Orders are created in the database directly (no payment captured) and you're redirected to `/checkout/success?orderId=...`.
- **Emails**: Confirmation emails are logged to the server console instead of sent.
- **Review photos**: Uploadthing button is hidden; photos are stored as base64 data URLs.
- `/api/config` exposes the active capabilities to the client.

## Enable Real Services

- **Stripe**: set `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY` (test keys from the Stripe dashboard), and `STRIPE_WEBHOOK_SECRET`. For local webhook testing run `stripe listen --forward-to localhost:3000/api/checkout/webhook` and copy the signing secret.
- **Resend**: set `RESEND_API_KEY` (`re_...`) and add your sending domain for the from-address.
- **Uploadthing**: set `UPLOADTHING_TOKEN` and `UPLOADTHING_APP_ID`.

## Project Structure

```
app/
  page.tsx              # Home
  shop/                 # Shop with filters / search / sort
  product/[slug]/       # Product detail + reviews
  checkout/             # Checkout + success
  track-order/          # Order tracking
  account/              # Account dashboard (orders, addresses, profile)
  admin/reviews/        # Review moderation (admin only)
  login/ register/ about/ reviews/ contact/
  api/                  # auth, products, checkout(+webhook, order), reviews,
                        # admin/reviews, track-order, account(+addresses),
                        # contact, register, config, uploadthing
components/
  layout/               # Navbar, Footer, cart & wishlist drawers, providers
  product/              # Gallery, buy box, cards, comparison bar/modal
  reviews/              # Review form, item, image uploader
  ui/                   # shadcn-style primitives
  emails/               # React Email templates
lib/
  db/                   # Prisma client, serialize/parse helpers
  store/                # Zustand stores
  auth.ts stripe.ts resend.ts order.ts constants.ts utils.ts
prisma/
  schema.prisma seed.ts
public/images/          # SVG product + lifestyle imagery
```

## Notes

- SQLite has no native array columns, so `images`, `colors` and `features` are stored as JSON strings and parsed with helpers in `lib/db/parse.ts`.
- `npm` on this machine blocks lifecycle scripts (`allow-scripts=opencode-ai`); Prisma's client is generated via the `db:setup` script instead of `postinstall`.
- `sharp` (used by `next/image`) had its install script skipped — image optimization falls back to the default loader.
