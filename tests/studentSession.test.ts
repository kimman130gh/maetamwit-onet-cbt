import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  STUDENT_SESSION_STORAGE_KEY,
  STUDENT_SESSION_TTL_MS,
  clearStudentSession,
  createStudentSession,
  deriveStudentAuthPassword,
  getRemainingSessionMinutes,
  loadValidStudentSession,
  saveStudentSession,
  type StorageLike,
} from '../src/lib/studentSession.ts';

function makeMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem(k) {
      return store.has(k) ? store.get(k)! : null;
    },
    setItem(k, v) {
      store.set(k, v);
    },
    removeItem(k) {
      store.delete(k);
    },
  };
}

describe('student 120-minute session persistence', () => {
  it('sets TTL to exactly 120 minutes and saves without raw password', () => {
    assert.equal(STUDENT_SESSION_TTL_MS, 120 * 60 * 1000);
    const storage = makeMemoryStorage();
    const now = 1_700_000_000_000;
    const session = createStudentSession(
      {
        studentEmail: 'mt01234@maetamwit.ac.th',
        studentCode: '01234',
        studentName: 'ด.ช.รักเรียน ใจดี',
        studentRoom: 'ม.2/1',
        gradeFilter: 'ม.2',
      },
      now
    );

    saveStudentSession(storage, session);
    const raw = storage.getItem(STUDENT_SESSION_STORAGE_KEY) || '';
    assert.equal(raw.includes('Mtwit01234'), false);
    assert.equal(raw.includes('password'), false);

    const restored = loadValidStudentSession(storage, now + 60 * 60 * 1000);
    assert.ok(restored);
    assert.equal(restored.studentCode, '01234');
    assert.equal(getRemainingSessionMinutes(restored.expiresAt, now + 60 * 60 * 1000), 60);
    assert.equal(deriveStudentAuthPassword(restored.studentCode), 'Mtwit01234');
  });

  it('expires and deletes stored session at exact 120-minute boundary', () => {
    const storage = makeMemoryStorage();
    const now = 1_700_000_000_000;
    const session = createStudentSession(
      {
        studentEmail: 'mt01234@maetamwit.ac.th',
        studentCode: '01234',
        studentName: 'ด.ช.รักเรียน ใจดี',
        studentRoom: 'ม.2/1',
        gradeFilter: 'ม.2',
      },
      now
    );
    saveStudentSession(storage, session);

    // 1 ms before 120 minutes -> still valid
    assert.ok(loadValidStudentSession(storage, now + STUDENT_SESSION_TTL_MS - 1));
    assert.equal(getRemainingSessionMinutes(session.expiresAt, now + STUDENT_SESSION_TTL_MS - 1), 1);

    // At 120 minutes -> expired and cleared
    assert.equal(loadValidStudentSession(storage, now + STUDENT_SESSION_TTL_MS), null);
    assert.equal(storage.getItem(STUDENT_SESSION_STORAGE_KEY), null);
    assert.equal(getRemainingSessionMinutes(session.expiresAt, now + STUDENT_SESSION_TTL_MS), 0);
  });

  it('clears storage on manual logout and handles corrupt JSON safely', () => {
    const storage = makeMemoryStorage();
    const session = createStudentSession({
      studentEmail: 'mt05555@maetamwit.ac.th',
      studentCode: '05555',
      studentName: 'ด.ญ.มานี',
      studentRoom: 'ม.1/1',
      gradeFilter: 'ม.1',
    });
    saveStudentSession(storage, session);
    clearStudentSession(storage);
    assert.equal(storage.getItem(STUDENT_SESSION_STORAGE_KEY), null);

    storage.setItem(STUDENT_SESSION_STORAGE_KEY, '{invalid-json');
    assert.equal(loadValidStudentSession(storage), null);
    assert.equal(storage.getItem(STUDENT_SESSION_STORAGE_KEY), null);
  });
});
