'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Question, QuizSession, SaveStatus, QuestionNavItem, Answer } from '@/types';
import { QUIZ_TITLE } from '@/data/quiz-config';
import Timer from '@/components/quiz/Timer';
import QuestionNavigator from '@/components/quiz/QuestionNavigator';
import SaveIndicator from '@/components/quiz/SaveIndicator';
import { TextQuestion, ClassificationQuestion } from '@/components/quiz/QuestionCard';
import ProgressBar from '@/components/ui/ProgressBar';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import LoadingState from '@/components/ui/LoadingState';

export default function QuizClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session');

  const [session, setSession] = useState<QuizSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | Record<string, string>>>({});
  const [answerIds, setAnswerIds] = useState<Record<string, string>>({});
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadingState, setLoadingState] = useState(true);
  const [error, setError] = useState('');

  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const pendingSaveRef = useRef<{ questionId: string; data: unknown } | null>(null);

  // ============================================================
  // Load session + questions + saved answers
  // ============================================================
  useEffect(() => {
    if (!sessionId) {
      // Try to resume from localStorage
      const savedId = localStorage.getItem('quiz_session_id');
      if (savedId) {
        router.replace(`/quiz?session=${savedId}`);
      } else {
        router.replace('/');
      }
      return;
    }

    async function loadData() {
      try {
        // Fetch session
        const sessionRes = await fetch(`/api/sessions?id=${sessionId}`);
        const sessionData = await sessionRes.json();

        if (!sessionRes.ok || !sessionData.session) {
          router.replace('/');
          return;
        }

        const sess = sessionData.session as QuizSession;

        // If session is already done, redirect to completed
        if (sess.status === 'submitted' || sess.status === 'expired') {
          router.replace(`/completed?session=${sessionId}&status=${sess.status}`);
          return;
        }

        setSession(sess);

        // Fetch questions
        const questionsRes = await fetch('/api/questions');
        const questionsData = await questionsRes.json();
        setQuestions(questionsData.questions || []);

        // Fetch saved answers (resume)
        const answersRes = await fetch(`/api/answers/saved?sessionId=${sessionId}`);
        const answersData = await answersRes.json();

        if (answersData.answers) {
          const savedAnswers: Record<string, string | Record<string, string>> = {};
          const savedIds: Record<string, string> = {};

          for (const ans of answersData.answers as Answer[]) {
            if (ans.answer_text) {
              savedAnswers[ans.question_id] = ans.answer_text;
            } else if (ans.answer_json) {
              savedAnswers[ans.question_id] = ans.answer_json;
            }
            savedIds[ans.question_id] = ans.id;
          }

          setAnswers(savedAnswers);
          setAnswerIds(savedIds);
        }

        setLoadingState(false);
      } catch {
        setError('Gagal memuat data. Coba refresh halaman.');
        setLoadingState(false);
      }
    }

    loadData();
  }, [sessionId, router]);

  // ============================================================
  // Autosave with debounce
  // ============================================================
  const saveAnswer = useCallback(
    async (questionId: string, answerText?: string, answerJson?: Record<string, string>) => {
      if (!sessionId) return;

      setSaveStatus('saving');

      try {
        const res = await fetch('/api/answers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            questionId,
            answerText: answerText || null,
            answerJson: answerJson || null,
          }),
        });

        const data = await res.json();

        if (res.ok && data.answer) {
          setAnswerIds((prev) => ({ ...prev, [questionId]: data.answer.id }));
          setSaveStatus('saved');

          // Save to localStorage as fallback
          const key = `quiz_answer_${sessionId}_${questionId}`;
          localStorage.setItem(key, JSON.stringify({ answerText, answerJson }));
        } else {
          setSaveStatus('error');
          // Queue for retry
          pendingSaveRef.current = { questionId, data: { answerText, answerJson } };
        }
      } catch {
        setSaveStatus('error');
        // Save locally as fallback
        const key = `quiz_answer_${sessionId}_${questionId}`;
        localStorage.setItem(key, JSON.stringify({ answerText, answerJson }));
        pendingSaveRef.current = { questionId, data: { answerText, answerJson } };
      }
    },
    [sessionId]
  );

  // Retry failed saves
  useEffect(() => {
    if (saveStatus !== 'error' || !pendingSaveRef.current) return;

    const timer = setTimeout(async () => {
      if (pendingSaveRef.current) {
        const { questionId, data } = pendingSaveRef.current;
        const d = data as { answerText?: string; answerJson?: Record<string, string> };
        pendingSaveRef.current = null;
        await saveAnswer(questionId, d.answerText, d.answerJson);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [saveStatus, saveAnswer]);

  const debouncedSave = useCallback(
    (questionId: string, value: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        saveAnswer(questionId, value);
      }, 800);
    },
    [saveAnswer]
  );

  // ============================================================
  // Answer change handlers
  // ============================================================
  const handleTextChange = useCallback(
    (questionId: string, value: string) => {
      setAnswers((prev) => ({ ...prev, [questionId]: value }));
      debouncedSave(questionId, value);
    },
    [debouncedSave]
  );

  const handleClassificationChange = useCallback(
    (questionId: string, value: Record<string, string>) => {
      setAnswers((prev) => ({ ...prev, [questionId]: value }));
      // Classification changes are immediate (no debounce needed)
      saveAnswer(questionId, undefined, value);
    },
    [saveAnswer]
  );

  // ============================================================
  // Submit / Expire
  // ============================================================
  const handleSubmit = useCallback(async () => {
    setSubmitting(true);
    try {
      // Save any pending answer first
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }

      const res = await fetch('/api/sessions/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, action: 'submit' }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.removeItem('quiz_session_id');
        localStorage.removeItem('quiz_alias');
        router.push(`/completed?session=${sessionId}&status=${data.status}`);
      } else {
        setError(data.error || 'Gagal mengumpulkan jawaban');
        setSubmitting(false);
        setShowSubmitModal(false);
      }
    } catch {
      setError('Koneksi gagal. Coba lagi.');
      setSubmitting(false);
      setShowSubmitModal(false);
    }
  }, [sessionId, router]);

  const handleExpired = useCallback(async () => {
    try {
      await fetch('/api/sessions/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, action: 'expire' }),
      });
    } catch {
      // Silent fail — server will catch it on next check
    }

    localStorage.removeItem('quiz_session_id');
    localStorage.removeItem('quiz_alias');
    router.push(`/completed?session=${sessionId}&status=expired`);
  }, [sessionId, router]);

  // ============================================================
  // Navigation items
  // ============================================================
  const navItems: QuestionNavItem[] = questions.map((q, idx) => ({
    number: q.question_number,
    answered: !!answers[q.id] && (
      typeof answers[q.id] === 'string'
        ? (answers[q.id] as string).trim().length > 0
        : Object.keys(answers[q.id] as Record<string, string>).length > 0
    ),
    active: idx === currentQ,
  }));

  const answeredCount = navItems.filter((n) => n.answered).length;
  const unansweredCount = navItems.filter((n) => !n.answered).length;
  const currentQuestion = questions[currentQ];

  // ============================================================
  // Render
  // ============================================================
  if (loadingState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingState message="Memuat soal..." />
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card-static p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-full bg-danger-50 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-danger-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="text-surface-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Muat Ulang</Button>
        </div>
      </div>
    );
  }

  if (!session || !currentQuestion) return null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-surface-100">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-surface-800 truncate hidden sm:block">{QUIZ_TITLE}</span>
          </div>

          <Timer deadlineAt={session.deadline_at!} onExpired={handleExpired} />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
        {/* Progress + Navigator */}
        <div className="mb-6 space-y-4">
          <ProgressBar current={currentQ + 1} total={questions.length} />
          <div className="flex items-center justify-between">
            <QuestionNavigator
              items={navItems}
              onSelect={(num) => setCurrentQ(num - 1)}
            />
            <SaveIndicator status={saveStatus} />
          </div>
        </div>

        {/* Question Card */}
        <div className="card-static p-6 sm:p-8 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary-50 text-primary-600 text-sm font-bold">
              {currentQuestion.question_number}
            </span>
            <span className="text-sm text-surface-400">
              Soal {currentQuestion.question_number} dari {questions.length}
            </span>
          </div>

          {currentQuestion.question_type === 'text' ? (
            <TextQuestion
              question={currentQuestion}
              value={(answers[currentQuestion.id] as string) || ''}
              onChange={(val) => handleTextChange(currentQuestion.id, val)}
            />
          ) : (
            <ClassificationQuestion
              question={currentQuestion}
              value={(answers[currentQuestion.id] as Record<string, string>) || {}}
              onChange={(val) => handleClassificationChange(currentQuestion.id, val)}
            />
          )}
        </div>

        {/* Error toast */}
        {error && (
          <div className="mb-4 p-3 bg-danger-50 rounded-xl border border-danger-500/20 text-sm text-danger-600 flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="secondary"
            onClick={() => setCurrentQ((prev) => Math.max(0, prev - 1))}
            disabled={currentQ === 0}
            id="btn-prev"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Sebelumnya
          </Button>

          {currentQ < questions.length - 1 ? (
            <Button
              onClick={() => setCurrentQ((prev) => Math.min(questions.length - 1, prev + 1))}
              id="btn-next"
            >
              Berikutnya
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Button>
          ) : (
            <Button
              onClick={() => setShowSubmitModal(true)}
              variant="primary"
              id="btn-submit"
            >
              Selesaikan & Kumpulkan
            </Button>
          )}
        </div>
      </main>

      {/* Submit Confirmation Modal */}
      <Modal open={showSubmitModal} onClose={() => !submitting && setShowSubmitModal(false)}>
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-surface-900 mb-1">Kumpulkan jawaban?</h2>
          <p className="text-sm text-surface-500">
            Pastikan semua jawaban sudah benar. Setelah dikumpulkan, kamu tidak dapat mengubah jawaban lagi.
          </p>
        </div>

        {/* Review */}
        <div className="bg-surface-50 rounded-xl p-4 mb-6 space-y-2">
          {navItems.map((item) => (
            <div key={item.number} className="flex items-center gap-2 text-sm">
              {item.answered ? (
                <svg className="w-4 h-4 text-success-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-surface-300" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" />
                </svg>
              )}
              <span className={item.answered ? 'text-surface-700' : 'text-surface-400'}>
                Soal {item.number} {item.answered ? 'sudah dijawab' : 'belum dijawab'}
              </span>
            </div>
          ))}
        </div>

        {unansweredCount > 0 && (
          <div className="bg-warning-50 rounded-xl p-3 mb-4 flex items-start gap-2">
            <svg className="w-5 h-5 text-warning-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="text-xs text-warning-700">
              Masih ada {unansweredCount} soal yang belum dijawab. Yakin ingin mengumpulkan?
            </p>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => setShowSubmitModal(false)}
            disabled={submitting}
            fullWidth
          >
            Kembali
          </Button>
          <Button
            onClick={handleSubmit}
            loading={submitting}
            fullWidth
            id="btn-confirm-submit"
          >
            Ya, Kumpulkan
          </Button>
        </div>
      </Modal>
    </div>
  );
}
