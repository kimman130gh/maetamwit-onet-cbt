# Student PWA (120m Session) & Teacher Remember-Me Persistent Session Plan

**Goal:** Convert `onet-cbt-supabase` (Student Portal) into an installable auto-updating PWA with a 120-minute persistent session (or manual logout), and add a "Remember me / Stay signed in" (`ค้างระบบ`) persistence toggle to `onet-cbt-teacher-app`.

**Architecture:**
1. **Student App (`onet-cbt-supabase`):**
   - Add `vite-plugin-pwa` (`registerType: 'autoUpdate'`, relative `base: './'`), student-branded PNG icons (`192`, `512`, `maskable`, `apple-touch-icon`), `manifest.webmanifest`, and `src/lib/pwa.ts` (install button + auto-update banner/reload).
   - Extract pure 120-minute student session persistence (`STUDENT_SESSION_TTL_MS = 120 * 60 * 1000`) into `src/lib/studentSession.ts` backed by `localStorage` (storing `studentEmail`, `studentCode`, `studentName`, `studentRoom`, `gradeFilter`, `loginAt`, `expiresAt` — never storing raw password in storage). On load / visibility change / 15s tick, expire automatically if `now >= expiresAt` (deferring kick-out while mid-exam until submission completes, and checking before starting any new exam). Show remaining session minutes and prominent Logout button in header.
2. **Teacher App (`onet-cbt-teacher-app`):**
   - Add dynamic auth storage adapter in `src/lib/supabase.ts` switching between `localStorage` (when `rememberSession = true`, default) and `sessionStorage` (when `rememberSession = false`), with `persistSession: true` and `autoRefreshToken: true` so remembered teachers stay signed in across PWA restarts/days until they click Logout.
   - Add `"จดจำและค้างระบบไว้"` checkbox on Teacher Login form + saved email convenience when checked + mode badge in header.

**Tech Stack:** React 19, TypeScript 5.7, Vite 6, `vite-plugin-pwa`, Supabase Auth (`supabase-js`), Node 24 (`node --test`), Python PIL.

## Global Constraints
- Student session max lifetime: 120 minutes (`7,200,000 ms`) from login, or immediate clear on manual Logout.
- Never store plain-text student password in `localStorage` or database.
- Student app continues to exclude all admin UI/routes (`AdminBackend`, `#/admin`).
- Teacher app persistent session honors the Remember Me toggle: `localStorage` when checked, `sessionStorage` when unchecked, and wipes both on explicit `signOut()`.

## Review Focus
- Student refreshes or closes/reopens installed PWA within 120 minutes -> restored directly into lobby with remaining time; after 120 minutes -> storage cleared and returned to login with clear expiry notice.
- Student mid-exam when 120 minutes elapse -> allowed to finish/submit current exam instead of losing answers, then logged out once leaving exam/result.
- Teacher unchecks "จำและค้างระบบไว้" -> session lives in `sessionStorage` only (and clears any prior `localStorage` Supabase auth keys) so closing the app signs out.
- Both `onet-cbt-supabase` and `onet-cbt-teacher-app` generate valid `dist/manifest.webmanifest` + `dist/sw.js` and pass `npm test` + `npm run build`.

---

### Task 1: Student App PWA Setup & Icons (`onet-cbt-supabase`)
- Modify `package.json`, `vite.config.ts`, `index.html`, `src/vite-env.d.ts`, `.gitignore` (`dev-dist`)
- Create `public/icons/*` (student-branded yellow/navy/teal icons via Python PIL + `icon.svg`)
- Create `src/lib/pwa.ts` and install `vite-plugin-pwa`

### Task 2: Student 120-Minute Session Management (`onet-cbt-supabase`)
- Create `tests/studentSession.test.ts` (TDD: save/load valid session, expired at exact 120m boundary, remaining minutes calculation, manual clear, corrupt JSON resilience)
- Create `src/lib/studentSession.ts`
- Modify `src/pages/StudentPortal.tsx` (restore session on mount, header countdown + Install PWA + Logout, expiry tick, check before `startExamRequest`, auto-clear after result if expired)

### Task 3: Teacher App Remember-Me Persistent Session (`onet-cbt-teacher-app`)
- Create `tests/authStorage.test.ts` (TDD: `localStorage` vs `sessionStorage` routing based on `rememberMe`, cleanup of opposite storage, `removeItem` clears both)
- Create `src/lib/authStorage.ts` and wire into `src/lib/supabase.ts`
- Modify `src/pages/TeacherDashboard.tsx` (add `"จดจำการเข้าสู่ระบบ (ค้างระบบไว้)"` checkbox, remember email when checked, pass flag before `signInWithPassword`, clear cleanly on signOut)

### Task 4: Verification & Local Commits
- Run `npm test` and `npm run build` in both repositories
- Verify `dist/manifest.webmanifest` and `dist/sw.js` in both repositories
- Commit cleanly in both repositories
