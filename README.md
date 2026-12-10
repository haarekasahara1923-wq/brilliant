# Prathvi Law College — Website & Admin CMS

A production-ready institutional website and content management system for **Prathvi Law College** (Kureri, Badagaon, near Devraj Hospital, Gwalior, MP), built with Next.js (App Router), TypeScript, Tailwind CSS, Neon PostgreSQL, Drizzle ORM, Auth.js (v5), Cloudinary, and Resend.

---

## Features

- **Database-Driven Public Pages**: Home, About Us (with Director & Principal messages), Gallery (Photos / Videos / PDFs with lightbox, video player, PDF viewer, albums, categories, and pagination), and Contact Us (tap-to-call phones, WhatsApp, Google Map, and rate-limited + honeypot-protected Admission Enquiry form).
- **Protected Admin CMS (`/admin`)**: Full add, edit, save, delete, reorder, and publish/unpublish controls for Site Settings, Hero Slider, Home Sections & Highlights, About & Leadership, Courses, Notices, Gallery & Albums, Contact Content, Social & Floating CTAs, Enquiries (with status tracking & CSV export), and Password management.
- **Direct Browser-to-Cloudinary Uploads**: Signed uploads directly from the browser with progress bars, file type/size validation, `f_auto,q_auto` delivery optimization, and automatic cleanup from Cloudinary on delete or replace.
- **Real-Time Public Updates**: Every admin mutation increments a DB content version and calls `revalidateTag` / `revalidatePath`. Open public tabs poll a cached `/api/content-version` endpoint every 10 seconds while visible without querying Neon on every poll.
- **SEO & Security**: Per-page dynamic metadata, Open Graph tags, `sitemap.xml`, `robots.txt`, `CollegeOrUniversity` JSON-LD, Auth.js credentials-only login with bcrypt, server-side session checks on all admin routes/actions/APIs, rate limiting, honeypot spam protection, and HTML sanitization.

---

## 1. Environment Variables

Copy `.env.example` to `.env.local` for local development:

```bash
cp .env.example .env.local
```

Required variables:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL connection string (`?sslmode=require`) |
| `AUTH_SECRET` | Random 32+ byte secret (`openssl rand -base64 32`) |
| `AUTH_URL` | `http://localhost:3000` locally, or `https://prathvilawcollege.space` in production |
| `ADMIN_EMAIL` | Initial administrator email for login & seed |
| `ADMIN_PASSWORD` | Initial administrator password for login & seed |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Cloud Name |
| `CLOUDINARY_API_KEY` | Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret |
| `RESEND_API_KEY` | Resend API key for enquiry email notifications |
| `CONTACT_TO_EMAIL` | Destination email for enquiry alerts (`info@prathvilawcollege.space`) |
| `CONTACT_FROM_EMAIL` | Verified sender email (`Prathvi Law College <noreply@prathvilawcollege.space>`) |
| `NEXT_PUBLIC_SITE_URL` | Canonical public URL (`https://prathvilawcollege.space`) |

---

## 2. Neon PostgreSQL Setup

1. Create a free account and project at [neon.tech](https://neon.tech).
2. Copy the **Pooled connection string** (with `?sslmode=require`) into `DATABASE_URL` in `.env.local`.
3. Push the Drizzle schema and seed initial data:

```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
```

> **Note**: Re-running `npm run db:seed` safely syncs the admin password from `ADMIN_EMAIL` / `ADMIN_PASSWORD` without duplicating existing content.

---

## 3. Cloudinary Setup

1. Create an account at [cloudinary.com](https://cloudinary.com).
2. From the **Dashboard**, copy **Cloud Name**, **API Key**, and **API Secret** into `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
3. Uploads are signed server-side via `/api/admin/cloudinary-sign` and sent directly from the browser into the `prathvi-law-college/` folder.
4. Ensure **PDF and ZIP files delivery** is enabled in Cloudinary **Settings → Security** if you plan to preview PDFs inline.

---

## 4. Resend Email Setup

1. Create an account at [resend.com](https://resend.com).
2. Add and verify your domain (`prathvilawcollege.space`) by adding the DNS SPF/DKIM records provided by Resend.
3. Generate an API key and set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL`.

---

## 5. Local Development

```bash
npm run dev
```

- Public site: [http://localhost:3000](http://localhost:3000)
- Admin panel: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 6. GitHub Push

Initialize or push to your GitHub repository:

```bash
git add .
git commit -m "Initial production build for Prathvi Law College"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

---

## 7. Vercel Deployment

1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Under **Environment Variables**, add all variables listed in `.env.example` (set `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to `https://prathvilawcollege.space`).
3. Leave the framework preset as **Next.js** and click **Deploy**.
4. After the first deployment, run `npm run db:push` and `npm run db:seed` once against your production `DATABASE_URL` (if not already run).

---

## 8. Custom Domain (`prathvilawcollege.space`)

1. In your Vercel project, go to **Settings → Domains** and add `prathvilawcollege.space` and `www.prathvilawcollege.space`.
2. In your domain registrar's DNS settings, add the records Vercel displays:
   - **A Record** for `@` → `76.76.21.21`
   - **CNAME Record** for `www` → `cname.vercel-dns.com`
3. Wait for DNS propagation and automatic SSL certificate provisioning by Vercel.
