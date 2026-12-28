# Akash Chaurasia — Academic & Research Portfolio

Production-ready Next.js (App Router, strict TypeScript), Tailwind CSS, React Three Fiber (`@react-three/fiber` + `@react-three/drei`), GSAP ScrollTrigger, Recharts, and Supabase portfolio engineered for **July 2027 full-time PhD applications, research advisors, and technical recruiters**.

Runs immediately out-of-the-box with zero environment variables via the local seed fallback in `src/data/seed.ts`.

---

## 1. Local Development & Verification

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

Open `http://localhost:3000` (append `?view=academic` for instant zero-WebGL Academic View).

---

## 2. Supabase & Analytics Setup

### Supabase Persistence & Auth (`/admin`)
1. Create a free Supabase project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run `supabase/migrations/001_initial_schema.sql` to create all 11 tables, RLS policies, and the 3 public-read / admin-write storage buckets (`cv-pdfs`, `publications`, `assets`).
3. Create your admin login user in **Authentication → Users** (e.g., your private email + strong password).
4. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ADMIN_ALLOWED_EMAIL` (recommended so only your exact email can access `/admin`)

### Privacy-Friendly Analytics (`/admin/overview`)
Configure **either** Umami or PostHog in `.env.local`:
- **Umami:** `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `NEXT_PUBLIC_UMAMI_SCRIPT_URL`, `UMAMI_API_URL`, `UMAMI_API_TOKEN`
- **PostHog:** `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`, `POSTHOG_PERSONAL_API_KEY`, `POSTHOG_PROJECT_ID`

*(When unconfigured, `/admin/overview` displays clean empty states—never fake visitor numbers.)*

---

## 3. Custom Draco `.glb` Avatar & Fallback Portrait

1. Compress your 3D character/avatar `.glb` with Draco (`gltf-pipeline` or Blender Draco export).
2. Sign in at `/admin/login` and navigate to **`/admin/settings`**.
3. Under **3D Avatar (.glb) & Fallback Portrait**, upload:
   - Your `.glb` file (stored in Supabase `assets` bucket, loaded on `/` with `useGLTF(url, true)`).
   - A 2D portrait image (`.png` / `.jpg` / `.webp`) used automatically in **Quick Academic View** and WebGL fallback cards.

---

## 4. Entering Tier A Records from `/admin`

Once signed into `/admin`, populate your verified private/optional records without touching code:
- **Class 10th & 12th Marks:** Open **`/admin/journey`**, enter School/Board/Year/Score for `education_10th` and `education_12th`, and toggle them **Visible**.
- **Public Email & Academic Links (Scholar, ORCID, DBLP, Semantic Scholar, LinkedIn):** Open **`/admin/settings`**, fill in the fields, and click **Save Settings**. Non-null links appear automatically in the Footer and `/contact`.
- **CV PDF:** Open **`/admin/cv`**, drag-and-drop your PDF, and click **Set Active**.
- **Co-Authors, DOIs & Paper PDFs:** Open **`/admin/publications`**, edit `Authors` / `BibTeX` / lifecycle status (`in_preparation` → `under_review` → `preprint` → `published`), and upload PDFs or figures.

---

## 5. Activating Tier B Hidden Slots (Zero Code Edits)

Every optional slot (`experience_internships`, `experience_predoc_ra`, `fellowships_grants`, `phd_lab_affiliation`, `overseas_visits`, `patents_copyrights`, `peer_review_service`, `awards_hackathons`, `invited_talks`, `open_datasets`, `collaborators_map`, `testimonials_press`, `industry_resume_toggle`) stays completely invisible on public pages while `empty`.

To inspect and activate them:
1. Toggle **Preview Hidden Slots: ON** in the `/admin` sidebar to preview hidden slots directly on public pages.
2. Add the corresponding item in **`/admin/journey`**, **`/admin/publications`**, or **`/admin/cv`**.
3. Flip the section flag from `EMPTY` to `LIVE` in **`/admin/journey`** (`site_sections`).

---

## 6. Free Hosting Deployment

- **Recommended (Full SSR + `/admin` + API routes):** Deploy this repository to **Vercel** (Hobby Free Plan) or **Netlify** and add your `.env` keys in project settings.
- **GitHub Repository:** Connect `ChaurasiyaAkash` and push to GitHub for automated CI/CD previews.

