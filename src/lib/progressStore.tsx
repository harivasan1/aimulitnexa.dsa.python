import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import {
  BenchmarkEntry,
  BenchmarkRecord,
  GuestStore,
  ModuleProgressData,
  SubmissionRecord,
  UserProfileData,
  Verdict,
} from '../types/dsa';

const GUEST_STORAGE_KEY = 'aimultinexa_dsa_guest_v1';
const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayUTC(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function computeNextStreak(lastActiveDate: string, currentStreak: number): number {
  const today = todayUTC();
  if (!lastActiveDate) return 1;
  if (lastActiveDate === today) return Math.max(1, currentStreak);
  if (lastActiveDate === yesterdayUTC()) return Math.max(1, currentStreak + 1);
  return 1;
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  return cleaned || 'item';
}

function sanitizePhotoURL(url: string | null | undefined): string {
  if (!url) return '';
  if (url.startsWith('https://') || url.startsWith('http://')) {
    return url.slice(0, 500);
  }
  return '';
}

function emptyGuestStore(): GuestStore {
  return {
    profile: {
      displayName: 'Guest Learner',
      photoURL: '',
      lastActiveDate: '',
      streak: 0,
    },
    progress: {},
    submissions: [],
    benchmarks: [],
  };
}

function loadGuestStore(): GuestStore {
  if (typeof window === 'undefined') return emptyGuestStore();
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return emptyGuestStore();
    const parsed = JSON.parse(raw) as Partial<GuestStore>;
    return {
      profile: {
        displayName: parsed.profile?.displayName || 'Guest Learner',
        photoURL: parsed.profile?.photoURL || '',
        lastActiveDate: parsed.profile?.lastActiveDate || '',
        streak: typeof parsed.profile?.streak === 'number' ? parsed.profile.streak : 0,
      },
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions.slice(0, 100) : [],
      benchmarks: Array.isArray(parsed.benchmarks) ? parsed.benchmarks.slice(0, 30) : [],
    };
  } catch {
    return emptyGuestStore();
  }
}

function saveGuestStore(store: GuestStore) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

function hasGuestData(store: GuestStore): boolean {
  return (
    Object.keys(store.progress).length > 0 ||
    store.submissions.length > 0 ||
    store.benchmarks.length > 0
  );
}

function timestampToIso(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

interface ProgressContextValue {
  user: User | null;
  authReady: boolean;
  loadingData: boolean;
  authError: string | null;
  profile: UserProfileData;
  progress: Record<string, ModuleProgressData>;
  submissions: SubmissionRecord[];
  benchmarks: BenchmarkRecord[];
  showImportPrompt: boolean;
  importingGuest: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  dismissImportPrompt: () => void;
  importGuestProgress: () => Promise<void>;
  setLessonCompleted: (moduleId: string, completed: boolean) => Promise<void>;
  recordSubmission: (params: {
    moduleId: string;
    code: string;
    verdict: Verdict;
    passed: number;
    total: number;
    runtimeMs: number;
  }) => Promise<void>;
  saveBenchmark: (params: {
    algorithms: string[];
    inputSizes: number[];
    results: BenchmarkEntry[];
  }) => Promise<void>;
  isGuest: boolean;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfileData>(() => loadGuestStore().profile);
  const [progress, setProgress] = useState<Record<string, ModuleProgressData>>(
    () => loadGuestStore().progress
  );
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>(
    () => loadGuestStore().submissions
  );
  const [benchmarks, setBenchmarks] = useState<BenchmarkRecord[]>(
    () => loadGuestStore().benchmarks
  );

  const [showImportPrompt, setShowImportPrompt] = useState(false);
  const [importingGuest, setImportingGuest] = useState(false);
  const guestPromptCheckedRef = useRef<string | null>(null);

  // Startup connection check
  useEffect(() => {
    void testConnection();
  }, []);

  // Load authenticated user's Firestore data
  const loadUserCloudData = useCallback(async (firebaseUser: User) => {
    setLoadingData(true);
    const uid = firebaseUser.uid;
    const today = todayUTC();
    const userDocRef = doc(db, 'users', uid);

    try {
      const userSnap = await getDoc(userDocRef);
      let loadedProfile: UserProfileData;
      let isNewUser = false;

      if (!userSnap.exists()) {
        isNewUser = true;
        loadedProfile = {
          displayName: (firebaseUser.displayName || 'Learner').slice(0, 120),
          photoURL: sanitizePhotoURL(firebaseUser.photoURL),
          lastActiveDate: today,
          streak: 0,
        };
        await setDoc(userDocRef, {
          ...loadedProfile,
          createdAt: serverTimestamp(),
        });
      } else {
        const data = userSnap.data();
        loadedProfile = {
          displayName: typeof data.displayName === 'string' ? data.displayName : 'Learner',
          photoURL: typeof data.photoURL === 'string' ? data.photoURL : '',
          lastActiveDate: typeof data.lastActiveDate === 'string' ? data.lastActiveDate : '',
          streak: typeof data.streak === 'number' ? data.streak : 0,
          createdAt: timestampToIso(data.createdAt),
        };
      }
      setProfile(loadedProfile);

      // Load progress subcollection (bounded limit covering all modules & case studies)
      const progSnap = await getDocs(
        queryCollectionSafe(`users/${uid}/progress`, 300)
      );
      const progMap: Record<string, ModuleProgressData> = {};
      progSnap.forEach((docSnap) => {
        const d = docSnap.data();
        progMap[docSnap.id] = {
          lessonCompleted: Boolean(d.lessonCompleted),
          solved: Boolean(d.solved),
          attempts: typeof d.attempts === 'number' ? d.attempts : 0,
          accepted: typeof d.accepted === 'number' ? d.accepted : 0,
          updatedAt: timestampToIso(d.updatedAt),
        };
      });
      setProgress(progMap);

      // Load recent submissions
      const subRef = collection(db, 'users', uid, 'submissions');
      const subSnap = await getDocs(
        await buildOrderedQuery(subRef, 'createdAt', 50)
      );
      const subList: SubmissionRecord[] = [];
      subSnap.forEach((docSnap) => {
        const d = docSnap.data();
        subList.push({
          id: docSnap.id,
          moduleId: String(d.moduleId || ''),
          code: String(d.code || ''),
          verdict: (d.verdict as Verdict) || 'Runtime Error',
          passed: typeof d.passed === 'number' ? d.passed : 0,
          total: typeof d.total === 'number' ? d.total : 0,
          runtimeMs: typeof d.runtimeMs === 'number' ? d.runtimeMs : 0,
          createdAt: timestampToIso(d.createdAt),
        });
      });
      setSubmissions(subList);

      // Load recent benchmarks
      const benchRef = collection(db, 'users', uid, 'benchmarks');
      const benchSnap = await getDocs(
        await buildOrderedQuery(benchRef, 'createdAt', 20)
      );
      const benchList: BenchmarkRecord[] = [];
      benchSnap.forEach((docSnap) => {
        const d = docSnap.data();
        benchList.push({
          id: docSnap.id,
          algorithms: Array.isArray(d.algorithms) ? d.algorithms : [],
          inputSizes: Array.isArray(d.inputSizes) ? d.inputSizes : [],
          results: Array.isArray(d.results) ? d.results : [],
          createdAt: timestampToIso(d.createdAt),
        });
      });
      setBenchmarks(benchList);

      // Offer guest import if new sign-in or user has local guest data not yet imported
      if (guestPromptCheckedRef.current !== uid) {
        guestPromptCheckedRef.current = uid;
        const guest = loadGuestStore();
        if (hasGuestData(guest) && (isNewUser || Object.keys(progMap).length === 0)) {
          setShowImportPrompt(true);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      setAuthError(null);

      if (firebaseUser) {
        void loadUserCloudData(firebaseUser);
      } else {
        guestPromptCheckedRef.current = null;
        setShowImportPrompt(false);
        const guest = loadGuestStore();
        setProfile(guest.profile);
        setProgress(guest.progress);
        setSubmissions(guest.submissions);
        setBenchmarks(guest.benchmarks);
      }
    });
    return unsubscribe;
  }, [loadUserCloudData]);

  const persistGuest = useCallback(
    (
      nextProfile: UserProfileData,
      nextProgress: Record<string, ModuleProgressData>,
      nextSubmissions: SubmissionRecord[],
      nextBenchmarks: BenchmarkRecord[]
    ) => {
      saveGuestStore({
        profile: nextProfile,
        progress: nextProgress,
        submissions: nextSubmissions.slice(0, 100),
        benchmarks: nextBenchmarks.slice(0, 30),
      });
    },
    []
  );

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    try {
      await signOutUser();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-out failed.');
    }
  }, []);

  const dismissImportPrompt = useCallback(() => {
    setShowImportPrompt(false);
  }, []);

  const updateCloudStreak = useCallback(
    async (firebaseUser: User, currentProfile: UserProfileData): Promise<UserProfileData> => {
      const today = todayUTC();
      const nextStreak = computeNextStreak(currentProfile.lastActiveDate, currentProfile.streak);
      const updated: UserProfileData = {
        ...currentProfile,
        displayName: (currentProfile.displayName || firebaseUser.displayName || 'Learner').slice(0, 120),
        photoURL: sanitizePhotoURL(currentProfile.photoURL || firebaseUser.photoURL),
        lastActiveDate: today,
        streak: nextStreak,
      };
      if (
        updated.lastActiveDate !== currentProfile.lastActiveDate ||
        updated.streak !== currentProfile.streak
      ) {
        try {
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            displayName: updated.displayName,
            photoURL: updated.photoURL,
            lastActiveDate: updated.lastActiveDate,
            streak: updated.streak,
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
        }
      }
      return updated;
    },
    []
  );

  const setLessonCompleted = useCallback(
    async (moduleId: string, completed: boolean) => {
      const safeModuleId = sanitizeId(moduleId);
      const prev = progress[safeModuleId] || {
        lessonCompleted: false,
        solved: false,
        attempts: 0,
        accepted: 0,
        updatedAt: new Date().toISOString(),
      };
      const nextEntry: ModuleProgressData = {
        ...prev,
        lessonCompleted: completed,
        updatedAt: new Date().toISOString(),
      };
      const nextProgress = { ...progress, [safeModuleId]: nextEntry };
      setProgress(nextProgress);

      if (user) {
        const path = `users/${user.uid}/progress/${safeModuleId}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'progress', safeModuleId), {
            lessonCompleted: nextEntry.lessonCompleted,
            solved: nextEntry.solved,
            attempts: nextEntry.attempts,
            accepted: nextEntry.accepted,
            updatedAt: serverTimestamp(),
          });
          if (completed) {
            const nextProfile = await updateCloudStreak(user, profile);
            setProfile(nextProfile);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      } else {
        const nextProfile = completed
          ? {
              ...profile,
              lastActiveDate: todayUTC(),
              streak: computeNextStreak(profile.lastActiveDate, profile.streak),
            }
          : profile;
        setProfile(nextProfile);
        persistGuest(nextProfile, nextProgress, submissions, benchmarks);
      }
    },
    [user, progress, profile, submissions, benchmarks, persistGuest, updateCloudStreak]
  );

  const recordSubmission = useCallback(
    async ({
      moduleId,
      code,
      verdict,
      passed,
      total,
      runtimeMs,
    }: {
      moduleId: string;
      code: string;
      verdict: Verdict;
      passed: number;
      total: number;
      runtimeMs: number;
    }) => {
      const safeModuleId = sanitizeId(moduleId);
      const safeCode = code.slice(0, 50000);
      const safeTotal = Math.max(0, Math.min(500, Math.floor(total)));
      const safePassed = Math.max(0, Math.min(safeTotal, Math.floor(passed)));
      const safeRuntime = Math.max(0, Math.min(120000, Math.round(runtimeMs)));
      const isAccepted = verdict === 'Accepted';
      const nowIso = new Date().toISOString();
      const subId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      const prevProg = progress[safeModuleId] || {
        lessonCompleted: false,
        solved: false,
        attempts: 0,
        accepted: 0,
        updatedAt: nowIso,
      };
      const nextProgEntry: ModuleProgressData = {
        lessonCompleted: prevProg.lessonCompleted,
        solved: prevProg.solved || isAccepted,
        attempts: prevProg.attempts + 1,
        accepted: prevProg.accepted + (isAccepted ? 1 : 0),
        updatedAt: nowIso,
      };
      const nextProgress = { ...progress, [safeModuleId]: nextProgEntry };
      const newSub: SubmissionRecord = {
        id: subId,
        moduleId: safeModuleId,
        code: safeCode,
        verdict,
        passed: safePassed,
        total: safeTotal,
        runtimeMs: safeRuntime,
        createdAt: nowIso,
      };
      const nextSubs = [newSub, ...submissions];

      setProgress(nextProgress);
      setSubmissions(nextSubs);

      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'submissions', subId), {
            moduleId: safeModuleId,
            code: safeCode,
            verdict,
            passed: safePassed,
            total: safeTotal,
            runtimeMs: safeRuntime,
            createdAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'users', user.uid, 'progress', safeModuleId), {
            lessonCompleted: nextProgEntry.lessonCompleted,
            solved: nextProgEntry.solved,
            attempts: nextProgEntry.attempts,
            accepted: nextProgEntry.accepted,
            updatedAt: serverTimestamp(),
          });
          const nextProfile = await updateCloudStreak(user, profile);
          setProfile(nextProfile);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/submissions/${subId}`);
        }
      } else {
        const nextProfile: UserProfileData = {
          ...profile,
          lastActiveDate: todayUTC(),
          streak: computeNextStreak(profile.lastActiveDate, profile.streak),
        };
        setProfile(nextProfile);
        persistGuest(nextProfile, nextProgress, nextSubs, benchmarks);
      }
    },
    [user, progress, profile, submissions, benchmarks, persistGuest, updateCloudStreak]
  );

  const saveBenchmark = useCallback(
    async ({
      algorithms,
      inputSizes,
      results,
    }: {
      algorithms: string[];
      inputSizes: number[];
      results: BenchmarkEntry[];
    }) => {
      const safeAlgorithms = algorithms.slice(0, 10).map((a) => String(a).slice(0, 80));
      const safeSizes = inputSizes.slice(0, 6).map((s) => Number(s));
      const safeResults = results.slice(0, 40).map((r) => ({
        algorithm: String(r.algorithm).slice(0, 80),
        size: Number(r.size),
        medianMs: r.medianMs === null ? null : Number(r.medianMs.toFixed(3)),
        peakBytes: r.peakBytes === null ? null : Math.round(r.peakBytes),
        skipped: Boolean(r.skipped),
        skipReason: r.skipReason ? String(r.skipReason).slice(0, 160) : '',
        repeats: Number(r.repeats) || 0,
      }));
      if (safeAlgorithms.length === 0 || safeSizes.length === 0 || safeResults.length === 0) {
        return;
      }

      const benchId = `bench_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const record: BenchmarkRecord = {
        id: benchId,
        algorithms: safeAlgorithms,
        inputSizes: safeSizes,
        results: safeResults,
        createdAt: new Date().toISOString(),
      };
      const nextBenchmarks = [record, ...benchmarks];
      setBenchmarks(nextBenchmarks);

      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'benchmarks', benchId), {
            algorithms: safeAlgorithms,
            inputSizes: safeSizes,
            results: safeResults,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/benchmarks/${benchId}`);
        }
      } else {
        persistGuest(profile, progress, submissions, nextBenchmarks);
      }
    },
    [user, profile, progress, submissions, benchmarks, persistGuest]
  );

  const importGuestProgress = useCallback(async () => {
    if (!user) return;
    setImportingGuest(true);
    try {
      const guest = loadGuestStore();
      const mergedProgress: Record<string, ModuleProgressData> = { ...progress };

      for (const [moduleId, guestEntry] of Object.entries(guest.progress)) {
        const safeId = sanitizeId(moduleId);
        if (!SAFE_ID_RE.test(safeId)) continue;
        const cloudEntry = mergedProgress[safeId];
        const attempts = Math.max(cloudEntry?.attempts || 0, guestEntry.attempts || 0);
        const accepted = Math.min(
          attempts,
          Math.max(cloudEntry?.accepted || 0, guestEntry.accepted || 0)
        );
        const merged: ModuleProgressData = {
          lessonCompleted: Boolean(cloudEntry?.lessonCompleted || guestEntry.lessonCompleted),
          solved: Boolean(cloudEntry?.solved || guestEntry.solved),
          attempts,
          accepted,
          updatedAt: new Date().toISOString(),
        };
        mergedProgress[safeId] = merged;
        await setDoc(doc(db, 'users', user.uid, 'progress', safeId), {
          lessonCompleted: merged.lessonCompleted,
          solved: merged.solved,
          attempts: merged.attempts,
          accepted: merged.accepted,
          updatedAt: serverTimestamp(),
        });
      }

      // Import recent guest submissions (bounded to 15 to respect quotas)
      const subsToImport = guest.submissions.slice(0, 15);
      for (const sub of subsToImport) {
        const safeSubId = SAFE_ID_RE.test(sub.id)
          ? sub.id
          : `imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const safeModId = sanitizeId(sub.moduleId);
        const safeTotal = Math.max(0, Math.min(500, Math.floor(sub.total)));
        const safePassed = Math.max(0, Math.min(safeTotal, Math.floor(sub.passed)));
        await setDoc(doc(db, 'users', user.uid, 'submissions', safeSubId), {
          moduleId: safeModId,
          code: sub.code.slice(0, 50000),
          verdict: sub.verdict,
          passed: safePassed,
          total: safeTotal,
          runtimeMs: Math.max(0, Math.min(120000, Math.round(sub.runtimeMs))),
          createdAt: serverTimestamp(),
        });
      }

      // Merge streak if guest streak is higher
      const nextStreak = Math.max(profile.streak, guest.profile.streak || 0);
      const nextLastActive =
        guest.profile.lastActiveDate > profile.lastActiveDate
          ? guest.profile.lastActiveDate
          : profile.lastActiveDate || todayUTC();

      await updateDoc(doc(db, 'users', user.uid), {
        displayName: profile.displayName || 'Learner',
        photoURL: sanitizePhotoURL(profile.photoURL),
        lastActiveDate: nextLastActive,
        streak: nextStreak,
      });

      setProgress(mergedProgress);
      setProfile({ ...profile, streak: nextStreak, lastActiveDate: nextLastActive });
      saveGuestStore(emptyGuestStore());
      setShowImportPrompt(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    } finally {
      setImportingGuest(false);
    }
  }, [user, progress, profile]);

  return (
    <ProgressContext.Provider
      value={{
        user,
        authReady,
        loadingData,
        authError,
        profile,
        progress,
        submissions,
        benchmarks,
        showImportPrompt,
        importingGuest,
        signIn,
        signOut,
        dismissImportPrompt,
        importGuestProgress,
        setLessonCompleted,
        recordSubmission,
        saveBenchmark,
        isGuest: !user,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

function queryCollectionSafe(path: string, maxDocs: number) {
  const parts = path.split('/');
  const colRef = collection(db, parts[0], ...parts.slice(1));
  return buildLimitQuery(colRef, maxDocs);
}

import { query as firestoreQuery } from 'firebase/firestore';

function buildLimitQuery(colRef: ReturnType<typeof collection>, maxDocs: number) {
  return firestoreQuery(colRef, limit(maxDocs));
}

async function buildOrderedQuery(
  colRef: ReturnType<typeof collection>,
  field: string,
  maxDocs: number
) {
  return firestoreQuery(colRef, orderBy(field, 'desc'), limit(maxDocs));
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return ctx;
}
