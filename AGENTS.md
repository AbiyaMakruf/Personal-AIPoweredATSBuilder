# AGENTS.md — Personal AI-Powered ATS Resume Builder (`cv.abiyamf.my.id`)

Panduan arsitektur, konvensi kode, dan instruksi operasional untuk AI Coding Agent maupun engineer yang mengembangkan **ATS Resume Studio**.

## 1. Gambaran Umum
- **Role**: Repositori karier terpusat (**Master Career Profile**) dan generator CV ramah ATS dinamis berbasis **Google Gemini API (`@google/genai`)**.
- **Live URL**: https://cv.abiyamf.my.id
- **Tech Stack**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Prisma ORM + **Neon Serverless PostgreSQL**, JWT Auth (`jose` + Web Crypto PBKDF2), `mammoth`, `zod`, PWA.

## 2. Struktur Direktori
- `prisma/schema.prisma`: 5 model multi-tenant (`User`, `MasterProfile`, `TailoredResume`, `JobApplication`, `AppSetting`).
- `src/lib/auth.ts`: JWT session (`HS256`, cookie `ats_session_token`) + PBKDF2 SHA-256 hashing (zero native binary dependency).
- `src/lib/db.ts`: Prisma singleton, seeding, CRUD, backup/import JSON.
- `src/lib/gemini.ts`: Service terpusat Google Gemini API (`gemini-3.1-flash-lite` sebagai model default).
- `src/app/api/`: `state`, `resumes`, `applications`, `ai`, `parse-cv`, dan `auth/[action]`.
- `src/components/`: `LandingPage`, `AtsResumePreview`, `TailoredCvStudio`, `MasterProfileEditor`, `ApplicationTracker`, `AutoTrimModal`, `MockInterviewModal`, `ToneSentimentModal`, `LegacyCvImportModal`, `SettingsModal`.
- `src/app/login`, `src/app/register`, `src/app/app`: Halaman auth dan Studio Workspace.
- `public/`: Ikon PWA ekosistem standar (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `favicon.ico`, `icon.svg`, `manifest.json`).

## 3. Environment Variables
Salin `.env.example` menjadi `.env` (jangan commit `.env*` ke Git):
- `POSTGRES_PRISMA_URL`: Connection string pooling Neon Postgres (runtime).
- `DATABASE_URL_UNPOOLED`: Connection string direct Neon Postgres (migration).
- `DATABASE_URL`: Alias connection string Postgres.
- `AUTH_SECRET`: Secret untuk signing JWT session cookie.
- `GEMINI_API_KEY`: Opsional default key (mendukung BYOK per user di menu Settings).
- `NEXT_PUBLIC_ROOT_DOMAIN`: Root domain ekosistem (default: `abiyamf.my.id`).

## 4. Prinsip & Konvensi Wajib
- **Strict Light Mode & Zero Gradients**: Tema terang modern, solid colors, border halus, anti-AI look.
- **Kepatuhan ATS 100%**: Single-column bersih, font standar ATS (`Calibri`, `Arial`, `Helvetica`, `Garamond`, `Times New Roman`), ekspor PDF vektor A4 (*selectable text*).
- **Zero Hallucination**: AI hanya menata, menerjemahkan (ID→EN), dan mengoptimalkan formula XYZ dari data asli user.
- **Model AI Wajib**: Gunakan **`gemini-3.1-flash-lite`** sebagai default utama (latensi terendah, hemat kuota).
- **Kesiapan Deploy**: `output: "standalone"` di `next.config.ts`.

## 5. Perintah Pengembangan & Verifikasi
```bash
npm install
npx prisma generate
npx prisma db push   # Hanya jika schema berubah
npm run dev          # Development server
npm run build        # Production build verification (wajib lulus sebelum commit)
```
