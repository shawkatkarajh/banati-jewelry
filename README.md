# Banati Jewelry · بناتي للمجوهرات

Showcase website for Banati Jewelry (by Youssef El Halabi), Bourj Al-Barajneh, Beirut.
Next.js (App Router) · TypeScript · Tailwind · Prisma + **Netlify Database** (Postgres) · **Netlify Blobs** (photos) · Auth.js. Everything is hosted inside Netlify. No prices, no cart.

- Public site in Arabic (`/ar`, default, RTL) and English (`/en`). WhatsApp "Ask about this piece" buttons, likes, live opening hours.
- Admin area at **`/admin`** (Arabic, with an English toggle): add/edit/hide/delete pieces with photo upload from the phone, plus built-in analytics.
- Guide for the owner (Lebanese Arabic): [docs/ADMIN_GUIDE_AR.md](docs/ADMIN_GUIDE_AR.md).

## 1. Run it locally

You need Node.js 20+ and the Netlify CLI (`npm i -g netlify-cli`).

**Recommended: with Netlify (real Netlify Database and Blobs):**
```bash
npm install
netlify login
netlify link          # pick the Banati site
npm run db:migrate    # apply migrations to the database
netlify dev           # http://localhost:8888
```

**Without Netlify (offline):** use Prisma's local Postgres; photos are stored in `.data/blobs/`.
```bash
npx prisma dev --name banati --detach   # prints a postgres://localhost:… URL → DATABASE_URL in .env.local
npm run db:migrate
npm run db:seed
npm run dev                             # http://localhost:3000
```

Stop `npm run dev` before `npm run build` (both use the `.next` folder).
On Windows PowerShell, if `npm` is blocked: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`.

## 2. Environment variables

| Variable | Where | What |
| --- | --- | --- |
| `NETLIFY_DB_URL` | set **automatically** by Netlify Database | Postgres connection used by Prisma |
| `DATABASE_URL` | optional (`.env.local`) | overrides the above, e.g. the local `prisma dev` database |
| `AUTH_SECRET` | Netlify + `.env.local` | long random string for login sessions (`openssl rand -base64 48`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Netlify + `.env.local` | the admin account, created by the next build if it does not exist yet (password: 10+ characters). Remove `ADMIN_PASSWORD` from Netlify afterwards |
| `ADMIN_NAME` | optional | defaults to "Youssef El Halabi" |
| `NEXT_PUBLIC_SITE_URL` | `netlify.toml` / Netlify | live address, for WhatsApp links and link previews |
| `NETLIFY_SITE_ID`, `NETLIFY_AUTH_TOKEN` | only to seed the **live** Blobs store from your PC | see section 4 |

## 3. Where things live

| What | Where |
| --- | --- |
| Pieces, categories, photos, stats | Database + Blobs, managed at `/admin` |
| Database schema / migrations / seed | `prisma/schema.prisma`, `prisma/migrations/`, `prisma/seed.ts`, `prisma/seed-data/` |
| Login, middleware | `src/auth.ts`, `src/auth.config.ts`, `src/middleware.ts` |
| Photo upload / storage / serving | `src/lib/images.ts`, `src/lib/storage.ts`, `src/app/img/[...key]/route.ts` |
| Tracking, analytics queries | `src/app/api/track/route.ts`, `src/components/analytics/`, `src/lib/analytics.ts` |
| Phones, WhatsApp number, address, **opening hours**, logo | `src/config/shop.ts` |
| All page text | `src/locales/ar.json`, `src/locales/en.json` (admin: `src/lib/admin-i18n.ts`) |

## 4. Deploy on Netlify

1. Put the project on GitHub, then in Netlify: **Add new site → Import an existing project**. Build settings come from `netlify.toml` (it runs `prisma migrate deploy` on every deploy).
2. The database is created by Netlify on the first deploy, because `@netlify/database` is in `package.json`. It sets `NETLIFY_DB_URL`.
3. **Site configuration → Environment variables:** add `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (and `NEXT_PUBLIC_SITE_URL` if different).
4. **Deploy.** Blobs need no setup.
5. **Seed once** (categories and pieces from `data/instagram-products.json`, a few older pieces, the admin user), from your PC:
   ```bash
   netlify link
   netlify dev:exec npm run db:seed
   ```
   If `dev:exec` can't reach the live Blobs store, set `NETLIFY_SITE_ID` (Site configuration → General) and `NETLIFY_AUTH_TOKEN` (User settings → Applications → Personal access token) in `.env.local`, put the production `DATABASE_URL` there too, run `npm run db:seed`, then remove them again.

   **Only the missing Instagram pieces and categories** (never changes what is already there): set the Netlify environment variable `IMPORT_INSTAGRAM` to `yes`, deploy once, then remove it.
6. Open `https://<your-site>/admin` and sign in.

Custom domain: add it in **Domain management**, then update `NEXT_PUBLIC_SITE_URL`.

## 5. Privacy

Analytics are first-party and cookie-less: the visitor id is `sha256(ip + user agent + daily salt)`, so it can't be traced back to a person and changes every day. Raw IPs are never stored. Bots and logged-in admins are not counted.
