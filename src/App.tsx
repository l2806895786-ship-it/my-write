import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './firebase.ts';
import { TEACHER_EMAIL, WRITING_TOPICS } from './data/topics.ts';
import type {
  CoachFeedback,
  RewriteCheckResult,
  TranslatedFeedback,
  WritingLevel,
  WritingRecord,
  WritingStep,
} from './types/writing.ts';
import { checkTextForPrivacy } from './utils/privacyCheck.ts';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { TopBar, type AppView } from './components/TopBar.tsx';
import { StepHeader } from './components/StepHeader.tsx';
import { HomeScreen } from './components/HomeScreen.tsx';
import { Step1Plan } from './components/Step1Plan.tsx';
import { Step2Draft } from './components/Step2Draft.tsx';
import { Step3AiHint } from './components/Step3AiHint.tsx';
import { Step4Rewrite } from './components/Step4Rewrite.tsx';
import { Step5Finish } from './components/Step5Finish.tsx';
import { RecordsView } from './components/RecordsView.tsx';

const AUTOSAVE_KEY = 'mywrite_draft_session_v1';

interface SavedDraftSession {
  topicId: string;
  step: WritingStep;
  writingLevel: WritingLevel;
  guidingAnswers: [string, string, string];
  selectedKeywords: string[];
  planNotes: string;
  draftText: string;
  firstDraft: string;
  rewriteText: string;
  reflectionChanged: string;
  reflectionLearned: string;
  reflectionAiHelp: string;
}

function loadSavedSession(): Partial<SavedDraftSession> {
  try {
    const raw = window.localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<SavedDraftSession>;
  } catch {
    return {};
  }
}

function parseTimestamp(val: unknown): Date {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate();
  }
  return new Date();
}

function MyWriteApp() {
  const saved = useMemo(() => loadSavedSession(), []);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [currentStep, setCurrentStep] = useState<WritingStep>(saved.step ?? 1);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    saved.topicId ?? WRITING_TOPICS[0].id
  );
  const [writingLevel, setWritingLevel] = useState<WritingLevel>(saved.writingLevel ?? 2);
  const [completedCount, setCompletedCount] = useState<number>(0);

  // Writing flow state
  const [guidingAnswers, setGuidingAnswers] = useState<[string, string, string]>(
    saved.guidingAnswers ?? ['', '', '']
  );
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>(saved.selectedKeywords ?? []);
  const [planNotes, setPlanNotes] = useState<string>(saved.planNotes ?? '');
  const [draftText, setDraftText] = useState<string>(saved.draftText ?? '');
  const [firstDraft, setFirstDraft] = useState<string>(saved.firstDraft ?? '');
  const [rewriteText, setRewriteText] = useState<string>(saved.rewriteText ?? '');

  // Coaching & Hint Ladder state
  const [feedback, setFeedback] = useState<CoachFeedback | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [hintLevel, setHintLevel] = useState<number>(0);
  const [translation, setTranslation] = useState<TranslatedFeedback | null>(null);
  const [translating, setTranslating] = useState(false);

  // Rewrite check state
  const [checkingRewrite, setCheckingRewrite] = useState(false);
  const [rewriteResult, setRewriteResult] = useState<RewriteCheckResult | null>(null);

  // Reflection & Save state
  const [reflectionChanged, setReflectionChanged] = useState<string>(
    saved.reflectionChanged ?? ''
  );
  const [reflectionLearned, setReflectionLearned] = useState<string>(
    saved.reflectionLearned ?? ''
  );
  const [reflectionAiHelp, setReflectionAiHelp] = useState<string>(saved.reflectionAiHelp ?? '');
  const [savingRecord, setSavingRecord] = useState(false);
  const [savedRecordId, setSavedRecordId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Records state
  const [studentRecords, setStudentRecords] = useState<WritingRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [allRecords, setAllRecords] = useState<WritingRecord[]>([]);
  const [allRecordsLoading, setAllRecordsLoading] = useState(false);

  const activeTopic = useMemo(
    () => WRITING_TOPICS.find((t) => t.id === selectedTopicId) ?? WRITING_TOPICS[0],
    [selectedTopicId]
  );

  const isTeacher = Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === TEACHER_EMAIL.toLowerCase()
  );

  // Persist current writing session locally so moving screens or reloading never loses text
  useEffect(() => {
    try {
      const payload: SavedDraftSession = {
        topicId: selectedTopicId,
        step: currentStep,
        writingLevel,
        guidingAnswers,
        selectedKeywords,
        planNotes,
        draftText,
        firstDraft,
        rewriteText,
        reflectionChanged,
        reflectionLearned,
        reflectionAiHelp,
      };
      window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    selectedTopicId,
    currentStep,
    writingLevel,
    guidingAnswers,
    selectedKeywords,
    planNotes,
    draftText,
    firstDraft,
    rewriteText,
    reflectionChanged,
    reflectionLearned,
    reflectionAiHelp,
  ]);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Load StudentProfile & own WritingRecords once authenticated
  useEffect(() => {
    if (authLoading || !user) {
      setStudentRecords([]);
      setAllRecords([]);
      return;
    }

    const profileRef = doc(db, 'studentProfiles', user.uid);
    getDoc(profileRef)
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const lvl = data.currentLevel;
          if (lvl === 1 || lvl === 2 || lvl === 3) {
            setWritingLevel(lvl);
          }
          if (typeof data.completedCount === 'number') {
            setCompletedCount(data.completedCount);
          }
        }
      })
      .catch((err) => {
        console.warn('Profile read note:', err);
      });

    setRecordsLoading(true);
    const ownQuery = query(
      collection(db, 'writingRecords'),
      where('studentUid', '==', user.uid)
    );
    const unsubOwn = onSnapshot(
      ownQuery,
      (snapshot) => {
        const list: WritingRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            studentUid: String(data.studentUid ?? ''),
            studentName: String(data.studentName ?? 'Student'),
            studentEmail: String(data.studentEmail ?? ''),
            topicId: String(data.topicId ?? ''),
            topicTitle: String(data.topicTitle ?? ''),
            cefrLevel: (data.cefrLevel as WritingRecord['cefrLevel']) ?? 'A2-B1',
            writingLevel: (data.writingLevel as WritingLevel) ?? 2,
            nextRecommendedLevel: (data.nextRecommendedLevel as WritingLevel) ?? 2,
            planNotes: String(data.planNotes ?? ''),
            selectedKeywords: Array.isArray(data.selectedKeywords) ? data.selectedKeywords : [],
            firstDraft: String(data.firstDraft ?? ''),
            finalText: String(data.finalText ?? ''),
            aiPraise: String(data.aiPraise ?? ''),
            aiFix: String(data.aiFix ?? ''),
            aiQuestion: String(data.aiQuestion ?? ''),
            aiTargetExcerpt: String(data.aiTargetExcerpt ?? ''),
            hintsUsed: Number(data.hintsUsed ?? 0),
            hintLevelReached: Number(data.hintLevelReached ?? 0),
            reflectionChanged: String(data.reflectionChanged ?? ''),
            reflectionLearned: String(data.reflectionLearned ?? ''),
            reflectionAiHelp: String(data.reflectionAiHelp ?? ''),
            createdAt: parseTimestamp(data.createdAt),
          };
        });
        list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        setStudentRecords(list);
        setRecordsLoading(false);
      },
      (error) => {
        setRecordsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'writingRecords');
      }
    );

    return () => unsubOwn();
  }, [authLoading, user]);

  // Teacher View listener (strictly only when verified teacher email is signed in)
  useEffect(() => {
    if (authLoading || !user || !isTeacher) {
      setAllRecords([]);
      return;
    }

    setAllRecordsLoading(true);
    const unsubAll = onSnapshot(
      collection(db, 'writingRecords'),
      (snapshot) => {
        const list: WritingRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            studentUid: String(data.studentUid ?? ''),
            studentName: String(data.studentName ?? 'Student'),
            studentEmail: String(data.studentEmail ?? ''),
            topicId: String(data.topicId ?? ''),
            topicTitle: String(data.topicTitle ?? ''),
            cefrLevel: (data.cefrLevel as WritingRecord['cefrLevel']) ?? 'A2-B1',
            writingLevel: (data.writingLevel as WritingLevel) ?? 2,
            nextRecommendedLevel: (data.nextRecommendedLevel as WritingLevel) ?? 2,
            planNotes: String(data.planNotes ?? ''),
            selectedKeywords: Array.isArray(data.selectedKeywords) ? data.selectedKeywords : [],
            firstDraft: String(data.firstDraft ?? ''),
            finalText: String(data.finalText ?? ''),
            aiPraise: String(data.aiPraise ?? ''),
            aiFix: String(data.aiFix ?? ''),
            aiQuestion: String(data.aiQuestion ?? ''),
            aiTargetExcerpt: String(data.aiTargetExcerpt ?? ''),
            hintsUsed: Number(data.hintsUsed ?? 0),
            hintLevelReached: Number(data.hintLevelReached ?? 0),
            reflectionChanged: String(data.reflectionChanged ?? ''),
            reflectionLearned: String(data.reflectionLearned ?? ''),
            reflectionAiHelp: String(data.reflectionAiHelp ?? ''),
            createdAt: parseTimestamp(data.createdAt),
          };
        });
        list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        setAllRecords(list);
        setAllRecordsLoading(false);
      },
      (error) => {
        setAllRecordsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'writingRecords');
      }
    );

    return () => unsubAll();
  }, [authLoading, user, isTeacher]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Sign in failed:', error);
      setAuthError('Could not complete Google sign-in. Please allow the sign-in popup and try again.');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    if (activeView === 'teacher') {
      setActiveView('home');
    }
  };

  const requestCoachFeedback = useCallback(
    async (textToCheck: string) => {
      const privacy = checkTextForPrivacy(textToCheck);
      if (privacy.hasPii) {
        setFeedback(null);
        return;
      }

      setFeedbackLoading(true);
      setFeedbackError(null);
      setTranslation(null);

      try {
        const resp = await fetch('/api/coach/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            draft: textToCheck,
            topicTitle: activeTopic.title,
            cefrLevel: activeTopic.cefrLevel,
            writingLevel,
            planNotes,
          }),
        });

        const data = (await resp.json()) as Record<string, unknown>;
        if (!resp.ok) {
          if (data.piiDetected) {
            setFeedback(null);
            setFeedbackLoading(false);
            return;
          }
          throw new Error(String(data.error || 'AI unavailable'));
        }

        setFeedback({
          targetExcerpt: String(data.targetExcerpt ?? ''),
          issueCategory: (data.issueCategory as CoachFeedback['issueCategory']) ?? 'Grammar',
          praise: String(data.praise ?? ''),
          fix: String(data.fix ?? ''),
          question: String(data.question ?? ''),
          hint1: String(data.hint1 ?? ''),
          hint2: String(data.hint2 ?? ''),
          hint3: String(data.hint3 ?? ''),
          source: 'ai',
        });
      } catch {
        // Section 8 & 9: If the AI does not answer, show a prepared fallback hint and keep text safe
        const firstSentence = textToCheck.split(/[.!?]/)[0]?.trim() || '';
        setFeedback({
          ...activeTopic.fallbackFeedback,
          targetExcerpt: firstSentence,
          source: 'fallback',
        });
        setFeedbackError('Milo is temporarily offline. Showing a prepared study hint so you can keep going.');
      } finally {
        setFeedbackLoading(false);
      }
    },
    [activeTopic, writingLevel, planNotes]
  );

  const handleRequestTranslation = async (lang: 'ko' | 'zh') => {
    if (!feedback) return;
    setTranslating(true);
    const activeHint =
      hintLevel === 1
        ? feedback.hint1
        : hintLevel === 2
          ? feedback.hint2
          : hintLevel >= 3
            ? feedback.hint3
            : '';

    try {
      const resp = await fetch('/api/coach/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetLang: lang,
          praise: feedback.praise,
          fix: feedback.fix,
          question: feedback.question,
          activeHint,
        }),
      });
      if (!resp.ok) throw new Error('Translation failed');
      const data = (await resp.json()) as TranslatedFeedback;
      setTranslation(data);
    } catch {
      setTranslation({
        language: lang,
        praise:
          lang === 'ko'
            ? `잘한 점: ${feedback.praise}`
            : `优点：${feedback.praise}`,
        fix:
          lang === 'ko'
            ? `고칠 부분: ${feedback.fix}`
            : `需要修改的地方：${feedback.fix}`,
        question:
          lang === 'ko'
            ? `생각해 볼 질문: ${feedback.question}`
            : `思考问题：${feedback.question}`,
        activeHint: activeHint
          ? lang === 'ko'
            ? `힌트: ${activeHint}`
            : `提示：${activeHint}`
          : '',
        source: 'fallback',
      });
    } finally {
      setTranslating(false);
    }
  };

  const handleCheckRewrite = async () => {
    const privacy = checkTextForPrivacy(rewriteText);
    if (privacy.hasPii) return;

    setCheckingRewrite(true);
    try {
      const resp = await fetch('/api/coach/check-rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstDraft,
          rewrittenText: rewriteText,
          aiFix: feedback?.fix ?? '',
          aiQuestion: feedback?.question ?? '',
          targetExcerpt: feedback?.targetExcerpt ?? '',
        }),
      });
      const data = (await resp.json()) as RewriteCheckResult & { piiDetected?: boolean };
      if (!resp.ok) {
        if (data.piiDetected) {
          setCheckingRewrite(false);
          return;
        }
        throw new Error('Check failed');
      }
      setRewriteResult(data);
    } catch {
      const changed = rewriteText.trim() !== firstDraft.trim();
      setRewriteResult({
        fixed: changed,
        praise: changed
          ? 'You revised your paragraph independently!'
          : 'Try changing the highlighted sentence before finishing.',
        guidance: changed
          ? 'Your changes are saved. Continue to Step 5 to compare before and after.'
          : 'Use the hint above to adjust the highlighted part.',
        source: 'fallback',
      });
    } finally {
      setCheckingRewrite(false);
    }
  };

  // Adaptive level calculation
  const nextRecommendedLevel: WritingLevel = useMemo(() => {
    if (rewriteResult?.fixed && hintLevel <= 1) {
      return Math.min(3, writingLevel + 1) as WritingLevel;
    }
    if (hintLevel >= 3 && !rewriteResult?.fixed) {
      return Math.max(1, writingLevel - 1) as WritingLevel;
    }
    return writingLevel;
  }, [rewriteResult, hintLevel, writingLevel]);

  const handleNextStep = () => {
    if (currentStep === 1) {
      setCurrentStep(2);
      return;
    }
    if (currentStep === 2) {
      if (!draftText.trim()) return;
      // Preserve firstDraft safely when moving from Step 2 -> Step 3
      const safeFirst = draftText;
      setFirstDraft(safeFirst);
      if (!rewriteText.trim() || rewriteText === firstDraft) {
        setRewriteText(safeFirst);
      }
      setSavedRecordId(null);
      setCurrentStep(3);
      void requestCoachFeedback(safeFirst);
      return;
    }
    if (currentStep === 3) {
      const privacy = checkTextForPrivacy(draftText);
      if (privacy.hasPii) return;
      // Sync sanitized draft if edited on Step 3
      if (!firstDraft || checkTextForPrivacy(firstDraft).hasPii) {
        setFirstDraft(draftText);
      }
      if (!rewriteText.trim() || checkTextForPrivacy(rewriteText).hasPii) {
        setRewriteText(draftText);
      }
      setCurrentStep(4);
      return;
    }
    if (currentStep === 4) {
      setCurrentStep(5);
    }
  };

  const handleBackStep = () => {
    if (currentStep === 1) {
      setActiveView('home');
      return;
    }
    setCurrentStep((prev) => Math.max(1, prev - 1) as WritingStep);
  };

  const canVisitStep = (step: WritingStep): boolean => {
    if (step === 1 || step === 2) return true;
    if (step === 3) return draftText.trim().length > 0;
    if (step === 4 || step === 5) {
      return draftText.trim().length > 0 && !checkTextForPrivacy(draftText).hasPii;
    }
    return false;
  };

  const handleSaveRecord = async () => {
    if (!user) return;
    setSavingRecord(true);
    setSaveError(null);

    const safeFirstDraft = (firstDraft || draftText).trim().slice(0, 5000);
    const safeFinalText = (rewriteText || draftText).trim().slice(0, 5000);
    const combinedPlanNotes = [
      ...guidingAnswers.map((a, i) => (a.trim() ? `${i + 1}. ${a.trim()}` : '')),
      planNotes.trim(),
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 2000);

    const recordId = `rec_${user.uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16)}_${Date.now()}`;
    const docPath = `writingRecords/${recordId}`;

    try {
      await setDoc(doc(db, 'writingRecords', recordId), {
        studentUid: user.uid,
        studentName: (user.displayName || user.email?.split('@')[0] || 'Student').slice(0, 100),
        studentEmail: (user.email || '').slice(0, 200),
        topicId: activeTopic.id.slice(0, 64),
        topicTitle: activeTopic.title.slice(0, 120),
        cefrLevel: activeTopic.cefrLevel,
        writingLevel,
        nextRecommendedLevel,
        planNotes: combinedPlanNotes,
        selectedKeywords: selectedKeywords.slice(0, 15).map((k) => k.slice(0, 60)),
        firstDraft: safeFirstDraft,
        finalText: safeFinalText,
        aiPraise: (feedback?.praise || 'You shared your ideas clearly.').slice(0, 500),
        aiFix: (feedback?.fix || 'Focus on connecting your ideas smoothly.').slice(0, 500),
        aiQuestion: (feedback?.question || 'How can you make one sentence clearer?').slice(0, 500),
        aiTargetExcerpt: (feedback?.targetExcerpt || '').slice(0, 500),
        hintsUsed: Math.min(3, Math.max(0, hintLevel)),
        hintLevelReached: Math.min(3, Math.max(0, hintLevel)),
        reflectionChanged: reflectionChanged.trim().slice(0, 1500),
        reflectionLearned: reflectionLearned.trim().slice(0, 1500),
        reflectionAiHelp: reflectionAiHelp.trim().slice(0, 1500),
        createdAt: serverTimestamp(),
      });

      // Update adaptive StudentProfile
      const profileRef = doc(db, 'studentProfiles', user.uid);
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        await updateDoc(profileRef, {
          currentLevel: nextRecommendedLevel,
          completedCount: completedCount + 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(profileRef, {
          uid: user.uid,
          currentLevel: nextRecommendedLevel,
          completedCount: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setWritingLevel(nextRecommendedLevel);
      setCompletedCount((c) => c + 1);
      setSavedRecordId(recordId);
    } catch (error) {
      setSaveError('Could not save your record. Please check your connection and try again.');
      handleFirestoreError(error, OperationType.CREATE, docPath);
    } finally {
      setSavingRecord(false);
    }
  };

  const handleStartNewSession = () => {
    setCurrentStep(1);
    setGuidingAnswers(['', '', '']);
    setSelectedKeywords([]);
    setPlanNotes('');
    setDraftText('');
    setFirstDraft('');
    setRewriteText('');
    setFeedback(null);
    setFeedbackError(null);
    setHintLevel(0);
    setTranslation(null);
    setRewriteResult(null);
    setReflectionChanged('');
    setReflectionLearned('');
    setReflectionAiHelp('');
    setSavedRecordId(null);
    setSaveError(null);
    setActiveView('home');
  };

  const isNextDisabled =
    (currentStep === 2 && draftText.trim().length === 0) ||
    (currentStep === 3 && checkTextForPrivacy(draftText).hasPii) ||
    (currentStep === 4 && (rewriteText.trim().length === 0 || checkTextForPrivacy(rewriteText).hasPii));

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
      <TopBar
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'teacher' && !isTeacher) return;
          setActiveView(view);
        }}
        user={user}
        authLoading={authLoading}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
      />

      {authError && (
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-4">
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center justify-between gap-2">
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              className="font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {activeView === 'home' && (
        <HomeScreen
          topics={WRITING_TOPICS}
          selectedTopicId={selectedTopicId}
          onSelectTopic={(id) => {
            if (id !== selectedTopicId) {
              setSelectedTopicId(id);
              setFeedback(null);
              setHintLevel(0);
              setRewriteResult(null);
            }
          }}
          writingLevel={writingLevel}
          onSelectLevel={setWritingLevel}
          onStartWriting={() => {
            setActiveView('workspace');
          }}
          user={user}
          onSignIn={() => void handleSignIn()}
          recentRecords={studentRecords}
          onViewAllRecords={() => setActiveView('records')}
        />
      )}

      {activeView === 'workspace' && (
        <div className="flex-1 flex flex-col">
          <StepHeader
            currentStep={currentStep}
            writingLevel={writingLevel}
            topicTitle={activeTopic.title}
            onGoHome={() => setActiveView('home')}
            onSelectStep={(step) => {
              if (step === 3 && !feedback && !feedbackLoading && draftText.trim()) {
                void requestCoachFeedback(draftText);
              }
              setCurrentStep(step);
            }}
            canVisitStep={canVisitStep}
          />

          <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {currentStep === 1 && (
              <Step1Plan
                topic={activeTopic}
                writingLevel={writingLevel}
                guidingAnswers={guidingAnswers}
                onUpdateGuidingAnswer={(idx, val) => {
                  setGuidingAnswers((prev) => {
                    const next: [string, string, string] = [...prev];
                    next[idx] = val;
                    return next;
                  });
                }}
                selectedKeywords={selectedKeywords}
                onToggleKeyword={(word) => {
                  setSelectedKeywords((prev) =>
                    prev.includes(word) ? prev.filter((w) => w !== word) : [...prev, word]
                  );
                }}
                planNotes={planNotes}
                onChangePlanNotes={setPlanNotes}
              />
            )}

            {currentStep === 2 && (
              <Step2Draft
                topic={activeTopic}
                writingLevel={writingLevel}
                draftText={draftText}
                onChangeDraftText={(val) => {
                  setDraftText(val);
                  if (!feedback) {
                    setFirstDraft(val);
                    setRewriteText(val);
                  }
                }}
                selectedKeywords={selectedKeywords}
                guidingAnswers={guidingAnswers}
                planNotes={planNotes}
              />
            )}

            {currentStep === 3 && (
              <Step3AiHint
                draftText={draftText}
                onChangeDraftText={(val) => {
                  setDraftText(val);
                  setFirstDraft(val);
                  setRewriteText(val);
                }}
                feedback={feedback}
                loading={feedbackLoading}
                errorMessage={feedbackError}
                hintLevel={hintLevel}
                onAdvanceHint={() => setHintLevel((h) => Math.min(3, h + 1))}
                onRequestFeedback={() => void requestCoachFeedback(draftText)}
                translation={translation}
                translating={translating}
                onRequestTranslation={(lang) => void handleRequestTranslation(lang)}
              />
            )}

            {currentStep === 4 && (
              <Step4Rewrite
                firstDraft={firstDraft || draftText}
                rewriteText={rewriteText}
                onChangeRewriteText={setRewriteText}
                feedback={feedback}
                hintLevel={hintLevel}
                onAdvanceHint={() => setHintLevel((h) => Math.min(3, h + 1))}
                checking={checkingRewrite}
                rewriteResult={rewriteResult}
                onCheckRewrite={() => void handleCheckRewrite()}
              />
            )}

            {currentStep === 5 && (
              <Step5Finish
                topic={activeTopic}
                writingLevel={writingLevel}
                nextRecommendedLevel={nextRecommendedLevel}
                firstDraft={firstDraft || draftText}
                finalText={rewriteText || draftText}
                feedback={feedback}
                hintsUsed={hintLevel}
                hintLevelReached={hintLevel}
                reflectionChanged={reflectionChanged}
                reflectionLearned={reflectionLearned}
                reflectionAiHelp={reflectionAiHelp}
                onChangeReflectionChanged={setReflectionChanged}
                onChangeReflectionLearned={setReflectionLearned}
                onChangeReflectionAiHelp={setReflectionAiHelp}
                user={user}
                onSignIn={() => void handleSignIn()}
                saving={savingRecord}
                savedRecordId={savedRecordId}
                saveError={saveError}
                onSaveRecord={() => void handleSaveRecord()}
                onStartNewSession={handleStartNewSession}
                onGoToRecords={() => setActiveView('records')}
              />
            )}
          </main>

          {/* Large Thumb-Friendly Bottom Back / Next Navigation */}
          <footer className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleBackStep}
                className="min-h-[48px] flex-1 sm:flex-none sm:min-w-[140px] px-5 py-2.5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back</span>
              </button>

              {currentStep < 5 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={isNextDisabled}
                  className="min-h-[48px] flex-1 sm:flex-none sm:min-w-[180px] px-6 py-2.5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartNewSession}
                  className="min-h-[48px] flex-1 sm:flex-none sm:min-w-[180px] px-6 py-2.5 inline-flex items-center justify-center text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                >
                  New Writing Topic
                </button>
              )}
            </div>
          </footer>
        </div>
      )}

      {activeView === 'records' && (
        <RecordsView
          mode="student"
          user={user}
          records={studentRecords}
          loading={recordsLoading}
          onSignIn={() => void handleSignIn()}
          onStartWriting={() => setActiveView('home')}
        />
      )}

      {activeView === 'teacher' && isTeacher && (
        <RecordsView
          mode="teacher"
          user={user}
          records={allRecords}
          loading={allRecordsLoading}
          onSignIn={() => void handleSignIn()}
          onStartWriting={() => setActiveView('home')}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MyWriteApp />
    </ErrorBoundary>
  );
}
