export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const STUDENT_SESSION_TTL_MS = 120 * 60 * 1000; // 120 นาที
export const STUDENT_SESSION_STORAGE_KEY = 'maetamwit_student_session_v1';

export interface StoredStudentSession {
  studentEmail: string;
  studentCode: string;
  studentName: string;
  studentRoom: string;
  gradeFilter: string;
  loginAt: number;
  expiresAt: number;
}

export function createStudentSession(
  input: Omit<StoredStudentSession, 'loginAt' | 'expiresAt'>,
  now: number = Date.now()
): StoredStudentSession {
  return {
    studentEmail: input.studentEmail,
    studentCode: input.studentCode,
    studentName: input.studentName,
    studentRoom: input.studentRoom,
    gradeFilter: input.gradeFilter,
    loginAt: now,
    expiresAt: now + STUDENT_SESSION_TTL_MS,
  };
}

export function saveStudentSession(
  storage: StorageLike,
  session: StoredStudentSession
): void {
  const payload: StoredStudentSession = {
    studentEmail: session.studentEmail,
    studentCode: session.studentCode,
    studentName: session.studentName,
    studentRoom: session.studentRoom,
    gradeFilter: session.gradeFilter,
    loginAt: session.loginAt,
    expiresAt: session.expiresAt,
  };
  storage.setItem(STUDENT_SESSION_STORAGE_KEY, JSON.stringify(payload));
}

export function clearStudentSession(storage: StorageLike): void {
  storage.removeItem(STUDENT_SESSION_STORAGE_KEY);
}

export function loadValidStudentSession(
  storage: StorageLike,
  now: number = Date.now()
): StoredStudentSession | null {
  const raw = storage.getItem(STUDENT_SESSION_STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<StoredStudentSession>;
    if (
      !parsed ||
      typeof parsed.studentEmail !== 'string' ||
      typeof parsed.studentCode !== 'string' ||
      typeof parsed.studentName !== 'string' ||
      typeof parsed.studentRoom !== 'string' ||
      typeof parsed.expiresAt !== 'number' ||
      !Number.isFinite(parsed.expiresAt)
    ) {
      clearStudentSession(storage);
      return null;
    }

    if (now >= parsed.expiresAt) {
      clearStudentSession(storage);
      return null;
    }

    return {
      studentEmail: parsed.studentEmail,
      studentCode: parsed.studentCode,
      studentName: parsed.studentName,
      studentRoom: parsed.studentRoom,
      gradeFilter: typeof parsed.gradeFilter === 'string' ? parsed.gradeFilter : 'ม.2',
      loginAt: typeof parsed.loginAt === 'number' ? parsed.loginAt : parsed.expiresAt - STUDENT_SESSION_TTL_MS,
      expiresAt: parsed.expiresAt,
    };
  } catch {
    clearStudentSession(storage);
    return null;
  }
}

export function getRemainingSessionMinutes(
  expiresAt: number,
  now: number = Date.now()
): number {
  const diff = expiresAt - now;
  if (diff <= 0) return 0;
  return Math.ceil(diff / 60_000);
}

export function deriveStudentAuthPassword(studentCode: string): string {
  return `Mtwit${studentCode}`;
}
