# Subject Filtering & Approval Controls Plan

**Goal:** Enable teachers to filter, bulk-approve/lock, report scores, and inspect the question bank by subject (including `การออกแบบและเทคโนโลยี (ว 4.1)`, `วิทยาการคำนวณ (ว 4.2)`, `วิชา MS Word`, `วิชา MS Excel`, and `วิชา MS PowerPoint`), and allow students to select those new subjects in the exam lobby.

**Architecture:**
1. Pure subject-classification helper (`src/lib/examSubjects.ts` in `onet-cbt-teacher-app`) maps each `ExamCatalogRow` (`grade`, `indicators`) to normalized subjects (`DESIGN_TECH`, `COMP_SCI`, or standalone subject names like `วิชา MS Word` / `วิชา MS Excel` / `วิชา MS PowerPoint`), plus dynamic grade/group options and filtered bulk-approval helpers.
2. Extend `src/lib/scoreReport.ts` in `onet-cbt-teacher-app` so standalone subject exams (`วิชา MS ...`) enrich submitters from `public.students` without falsely tagging them `crossGrade`, allow filtering by student grade or classroom (e.g., `ม.1`, `ม.1/1`), and support `(WORD|EXCEL|PPT)_Pxx_(PRE|POST)` in `buildGainScoreRows`.
3. Update `TeacherDashboard.tsx` (Tab 1 Grade/Group + Subject filters + Filtered Bulk Actions + subject badges; Tab 2 & Tab 3 dynamic grade/subject options) and `StudentPortal.tsx` (Lobby grade/subject selector).

**Tech Stack:** React 19, TypeScript 5.7, Vite 6, Node 24 (`node --test`).

## Global Constraints
- Derive exam subjects from `exams.grade` and `exams.indicators` without joining 6,600 `exam_items` rows at runtime (100% parity verified in live DB).
- Support any future `วิชา ...` added to `exams.grade` dynamically in dropdowns.
- Keep `onet-cbt-supabase` student-only (no admin routes/links).

## Review Focus
- Standalone subject exams (`วิชา MS Word` / `Excel` / `PowerPoint`) appear in Approval Tab, Score Report Tab, Question Bank Tab, and Student Lobby.
- M.1–M.3 exams covering both `ว 4.1` and `ว 4.2` match when filtering either `การออกแบบและเทคโนโลยี` or `วิทยาการคำนวณ` and display both subject badges.
- Filtered bulk action ("เปิด/ปิดตามที่กรอง") only updates `filteredExams` (respecting grade + subject + category filters) after confirmation.
- Score report for `วิชา MS ...` with `roomFilter = 'ALL'` enriches submitters from `public.students` without tagging `crossGrade: true`; filtering by a student room shows that room's roster including unsubmitted students.

---

### Task 1: Exam Subject Helper (`onet-cbt-teacher-app`)
- Test: `tests/examSubjects.test.ts` (TDD: single-subject M.1-M.3, dual-subject M.1-M.3, standalone MS Word/Excel/PPT, future `วิชา ...`, dynamic grade/subject options)
- Create: `src/lib/examSubjects.ts`

### Task 2: Subject-Aware Score Report & Gain Score (`onet-cbt-teacher-app`)
- Modify: `tests/scoreReport.test.ts` (add tests for `วิชา MS Excel` score report without `crossGrade` tag, filtering by room `ม.2/1`, and `WORD_P01_PRE/POST` Gain Score)
- Modify: `src/lib/scoreReport.ts`

### Task 3: TeacherDashboard UI & StudentPortal Lobby
- Modify: `onet-cbt-teacher-app/src/pages/TeacherDashboard.tsx`
- Modify: `onet-cbt-supabase/src/pages/StudentPortal.tsx`

### Task 4: Verification & Local Commits
- Run `npm test` and `npm run build` in both `onet-cbt-teacher-app` and `onet-cbt-supabase`
- Commit locally in both repositories
