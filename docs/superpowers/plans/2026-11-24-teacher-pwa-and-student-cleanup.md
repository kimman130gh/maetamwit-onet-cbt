# Teacher Management PWA & Student Portal Cleanup Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a standalone, responsive, auto-updating Progressive Web App (`onet-cbt-teacher-app`) installable on mobile and 2 work PCs for teachers, and remove the admin link and `#/admin` route from the student app (`onet-cbt-supabase`).

**Architecture:**
1. New standalone Vite + React 19 + TypeScript project at `D:\OneDrive - maetamwit.ac.th\0หลักสูตรระดับชั้นเรียน\onet-cbt-teacher-app` configured with `vite-plugin-pwa` (`registerType: 'autoUpdate'`, relative `base: './'`, PNG 192/512/maskable/Apple-touch icons, Workbox precache excluding cross-origin Supabase APIs) and auto-update reload handling.
2. Responsive Teacher App (`TeacherDashboard.tsx`) connected to existing Supabase (`mpkmxhxvcoowemjfdhcu`) via `teacher_admins` auth gate, replacing DOM `getElementById` inputs with controlled React drafts so both desktop tables and mobile cards work cleanly, plus existing 3 tabs (Approvals + M.1–M.3 bulk controls, Live Monitor + Whole-Class Score Report sorted Male -> Female -> Student ID + CSV Export + Gain Score, Question Bank viewer with search/indicator filter).
3. Clean up `onet-cbt-supabase` (`StudentPortal.tsx`, `App.tsx`, `types.ts`, removing `AdminBackend.tsx`, `scoreReport.ts`, `tests/scoreReport.test.ts` which now live in `onet-cbt-teacher-app`) while preserving `onet-exam` Edge Function, migrations, and `tests/scoreUpsert.test.ts`.

**Tech Stack:** React 19, TypeScript 5.7, Vite 6, `vite-plugin-pwa`, `@supabase/supabase-js`, `lucide-react`, Node 24 (`node --test`), Python PIL (icon generation).

## Global Constraints
- Both apps connect to the existing Supabase project (`mpkmxhxvcoowemjfdhcu`); no secrets committed to Git (`.env.local` stays gitignored).
- Teacher PWA must use `registerType: 'autoUpdate'` + `skipWaiting` + `clientsClaim` and relative `base: './'` so updates apply automatically on PCs and mobile when hosted on GitHub Pages subpath.
- Student app (`onet-cbt-supabase`) must contain zero admin footer links, zero `#/admin` routes, and zero `AdminBackend` code in its frontend bundle.
- Keep `onet-cbt-supabase` remote push held until the Teacher PWA repository is deployed (or user confirms), so teachers aren't locked out of live management during transition.

## Review Focus
- Teacher PWA Service Worker does NOT cache Supabase REST/Auth/Realtime calls, while precaching static assets and reloading cleanly when a new build activates.
- PWA manifest passes installability criteria (`name`, `short_name`, `start_url: './'`, `display: 'standalone'`, PNG `192x192`, `512x512`, `maskable` icons).
- Mobile responsive cards and desktop table in Approvals tab share the exact same controlled `examDrafts` state without duplicate DOM IDs.
- Student Portal has zero remaining references to `onGoAdmin`, `#/admin`, or `AdminBackend`, and `npm test` + `npm run build` pass in both repos.

---

### Task 1: Scaffold `onet-cbt-teacher-app` & PWA Configuration

**Files:**
- Create: `onet-cbt-teacher-app/package.json`
- Create: `onet-cbt-teacher-app/tsconfig.json`
- Create: `onet-cbt-teacher-app/vite.config.ts`
- Create: `onet-cbt-teacher-app/index.html`
- Create: `onet-cbt-teacher-app/.gitignore`
- Create: `onet-cbt-teacher-app/.env.example`
- Create: `onet-cbt-teacher-app/.github/workflows/deploy-pages.yml`
- Create: `onet-cbt-teacher-app/public/icons/*` (PNG 192, 512, maskable 512, apple-touch 180, SVG)

- [ ] **Step 1: Create project config files (`package.json` with `vite-plugin-pwa`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`, `.env.example`, `deploy-pages.yml`)**
- [ ] **Step 2: Generate crisp Teacher App PNG/SVG icons via Python PIL**
- [ ] **Step 3: Copy `.env.local` (gitignored) from `onet-cbt-supabase` and run `npm install`**

### Task 2: Migrate & Upgrade Teacher Dashboard, Score Report & PWA Auto-Update

**Files:**
- Create: `onet-cbt-teacher-app/src/vite-env.d.ts`
- Create: `onet-cbt-teacher-app/src/types.ts`
- Create: `onet-cbt-teacher-app/src/lib/supabase.ts`
- Create: `onet-cbt-teacher-app/src/lib/scoreReport.ts`
- Create: `onet-cbt-teacher-app/src/lib/pwa.ts` (install prompt + `virtual:pwa-register` auto-update toast/reload hook)
- Create: `onet-cbt-teacher-app/src/index.css` (PC + Mobile responsive styles, mobile bottom nav, approval cards on narrow viewports)
- Create: `onet-cbt-teacher-app/src/pages/TeacherDashboard.tsx` (controlled `examDrafts`, M.1–M.3 bulk approvals, score report, Gain Score, searchable question bank)
- Create: `onet-cbt-teacher-app/src/App.tsx`
- Create: `onet-cbt-teacher-app/src/main.tsx`
- Create: `onet-cbt-teacher-app/tests/scoreReport.test.ts`
- Create: `onet-cbt-teacher-app/README.md`

- [ ] **Step 1: Write unit tests in `onet-cbt-teacher-app/tests/scoreReport.test.ts`**
- [ ] **Step 2: Implement `src/` modules and responsive `TeacherDashboard.tsx`**
- [ ] **Step 3: Run `npm test` and `npm run build` in `onet-cbt-teacher-app` and verify `dist/manifest.webmanifest` + `dist/sw.js` exist**

### Task 3: Remove Admin Access & Links from Student App (`onet-cbt-supabase`)

**Files:**
- Modify: `onet-cbt-supabase/src/pages/StudentPortal.tsx` (remove `Props.onGoAdmin`, unused `Settings` import, and footer admin button)
- Modify: `onet-cbt-supabase/src/App.tsx` (remove `AdminBackend` and `#/admin` hash routing)
- Modify: `onet-cbt-supabase/src/types.ts` (keep student-only types cleanly)
- Delete: `onet-cbt-supabase/src/pages/AdminBackend.tsx`, `onet-cbt-supabase/src/lib/scoreReport.ts`, `onet-cbt-supabase/tests/scoreReport.test.ts`

- [ ] **Step 1: Update `StudentPortal.tsx`, `App.tsx`, `types.ts` and delete student-repo admin files**
- [ ] **Step 2: Verify `npm test` (`scoreUpsert.test.ts`) and `npm run build` pass with zero admin references in `dist/`**

### Task 4: Verification & Live Local PWA Check

- [ ] **Step 1: Confirm `onet-cbt-teacher-app` `npm test` and `npm run build` pass**
- [ ] **Step 2: Confirm `onet-cbt-supabase` `npm test` and `npm run build` pass and `rg`/Search finds zero `#/admin` or `teacher_admins` in `onet-cbt-supabase/src/`**
- [ ] **Step 3: Initialize Git repository in `onet-cbt-teacher-app` cleanly (verifying `.env.local` is ignored)**
