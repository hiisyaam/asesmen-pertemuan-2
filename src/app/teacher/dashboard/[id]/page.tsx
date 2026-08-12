'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { QuizSession, AnswerWithQuestion } from '@/types';
import { QUIZ_TITLE, SCORING, TOTAL_POINTS } from '@/data/quiz-config';
import { generateStudentPdf } from '@/lib/pdf/export';
import Button from '@/components/ui/Button';
import LoadingState from '@/components/ui/LoadingState';
import Toast from '@/components/ui/Toast';
import Badge from '@/components/ui/Badge';

export default function SessionDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id: sessionId } = use(params);
  const router = useRouter();

  const [session, setSession] = useState<QuizSession | null>(null);
  const [answers, setAnswers] = useState<AnswerWithQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  
  // Local state for corrections before saving
  const [corrections, setCorrections] = useState<Record<string, { score: string; feedback: string }>>({});
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetchDetail();
  }, [sessionId]);

  const fetchDetail = async () => {
    try {
      const res = await fetch(`/api/teacher/sessions/${sessionId}`);
      if (res.status === 401) {
        router.push('/teacher/login');
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setSession(data.session);
        setAnswers(data.answers);
        
        // Initialize corrections state
        const initialCorrections: Record<string, { score: string; feedback: string }> = {};
        data.answers.forEach((ans: AnswerWithQuestion) => {
          initialCorrections[ans.id] = {
            score: ans.teacher_score !== null ? ans.teacher_score.toString() : '',
            feedback: ans.teacher_feedback || '',
          };
        });
        setCorrections(initialCorrections);
      }
    } catch (err) {
      setToast({ message: 'Gagal mengambil detail siswa', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCorrectionChange = (answerId: string, field: 'score' | 'feedback', value: string) => {
    setCorrections(prev => ({
      ...prev,
      [answerId]: {
        ...prev[answerId],
        [field]: value
      }
    }));
  };

  const handleSaveCorrections = async () => {
    setSaving(true);
    
    // Prepare payload
    const payload = Object.entries(corrections).map(([answerId, data]) => ({
      answerId,
      score: data.score === '' ? null : Number(data.score),
      feedback: data.feedback
    }));

    try {
      const res = await fetch('/api/teacher/correct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ corrections: payload }),
      });

      if (res.ok) {
        setToast({ message: 'Koreksi berhasil disimpan', type: 'success' });
        // Refresh local data
        await fetchDetail();
      } else {
        setToast({ message: 'Gagal menyimpan koreksi', type: 'error' });
      }
    } catch {
      setToast({ message: 'Koneksi gagal', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    if (!session) return;
    setExporting(true);
    try {
      // Calculate current total based on local corrections
      const totalScore = Object.values(corrections).reduce((sum, curr) => {
        return sum + (curr.score ? Number(curr.score) : 0);
      }, 0);

      generateStudentPdf(session, answers, totalScore, TOTAL_POINTS, corrections);
      setToast({ message: 'PDF berhasil diunduh', type: 'success' });
    } catch {
      setToast({ message: 'Gagal membuat PDF', type: 'error' });
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <LoadingState message="Memuat detail..." />;
  if (!session) return null;

  const formatTimeStr = (iso: string | null) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  const isCompleted = session.status === 'submitted' || session.status === 'expired';
  const totalScore = Object.values(corrections).reduce((sum, curr) => sum + (curr.score ? Number(curr.score) : 0), 0);

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col">
      <header className="bg-white border-b border-surface-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/teacher/dashboard')}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-100 text-surface-600 hover:bg-surface-200 transition-colors"
              aria-label="Kembali"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="font-bold text-surface-900 text-lg flex items-center gap-2">
                Koreksi: {session.alias}
              </h1>
              <p className="text-xs text-surface-500">
                Waktu: {formatTimeStr(session.started_at)} - {formatTimeStr(session.submitted_at || session.deadline_at)}
              </p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleExport} loading={exporting} size="sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download PDF
            </Button>
            {isCompleted && (
              <Button onClick={handleSaveCorrections} loading={saving} size="sm">
                Simpan Koreksi
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 space-y-6">
        <div className="card p-6 flex flex-col sm:flex-row justify-between items-center gap-4 border-l-4 border-l-primary-500">
          <div>
            <p className="text-sm font-medium text-surface-500">Total Nilai Saat Ini</p>
            <p className="text-3xl font-bold text-primary-600">
              {totalScore} <span className="text-lg text-surface-400 font-normal">/ {TOTAL_POINTS}</span>
            </p>
          </div>
          <div>
            <span className="text-sm text-surface-500 mr-2">Status:</span>
            {session.status === 'submitted' ? <Badge variant="success">Submitted</Badge> : 
             session.status === 'expired' ? <Badge variant="warning">Waktu Habis</Badge> :
             <Badge variant="info">Sedang Mengerjakan</Badge>}
          </div>
        </div>

        {!isCompleted && (
          <div className="bg-warning-50 border border-warning-200 text-warning-700 p-4 rounded-xl flex items-start gap-3">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="text-sm">Siswa masih mengerjakan asesmen ini. Jawaban di bawah adalah jawaban tersimpan terakhir (autosave) dan belum final.</p>
          </div>
        )}

        <div className="space-y-6">
          {answers.map((answer) => {
            const q = answer.question;
            const maxPoints = q.points;
            const isAutoGraded = q.question_type === 'classification';

            return (
              <div key={answer.id} className="card p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-4">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-surface-100 text-surface-700 text-sm font-bold">
                    {q.question_number}
                  </span>
                  <span className="font-semibold text-surface-800 text-lg">
                    SOAL {q.question_number}
                  </span>
                  {isAutoGraded && <Badge variant="neutral" dot={false}>Auto-graded</Badge>}
                </div>

                <div className="mb-6 p-4 bg-surface-50 rounded-xl text-surface-700 font-medium">
                  {q.question_text}
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-bold text-surface-500 uppercase tracking-wider mb-3">Jawaban Siswa</h4>
                  
                  {q.question_type === 'text' ? (
                    <div className="p-4 border border-surface-200 rounded-xl bg-white whitespace-pre-wrap min-h-[100px]">
                      {answer.answer_text ? answer.answer_text : <span className="text-surface-400 italic">Belum dijawab</span>}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {q.options?.map((opt) => {
                        const correctChoice = q.correct_answer?.[opt.id];
                        const studentChoice = answer.answer_json?.[opt.id];
                        const isCorrect = correctChoice === studentChoice;

                        return (
                          <div key={opt.id} className="p-4 border border-surface-200 rounded-xl bg-white flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                            <p className="text-sm text-surface-700">{opt.text}</p>
                            <div className="flex items-center gap-3">
                              {studentChoice ? (
                                <span className="px-3 py-1 bg-surface-100 rounded-lg text-sm font-medium">
                                  {studentChoice}
                                </span>
                              ) : (
                                <span className="px-3 py-1 border border-dashed border-surface-300 rounded-lg text-sm text-surface-400">
                                  Kosong
                                </span>
                              )}
                              
                              {isCompleted && studentChoice && (
                                isCorrect ? (
                                  <svg className="w-5 h-5 text-success-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                ) : (
                                  <svg className="w-5 h-5 text-danger-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                  </svg>
                                )
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="bg-primary-50 rounded-xl p-5 border border-primary-100 flex flex-col sm:flex-row gap-4">
                  <div className="w-full sm:w-1/4 flex-shrink-0">
                    <label className="block text-sm font-bold text-primary-800 mb-1.5">Nilai (Maks {maxPoints})</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max={maxPoints}
                        value={corrections[answer.id]?.score ?? ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '' || (Number(val) >= 0 && Number(val) <= maxPoints)) {
                            handleCorrectionChange(answer.id, 'score', val);
                          }
                        }}
                        disabled={!isCompleted}
                        className="w-full px-4 py-2.5 rounded-xl border border-primary-200 bg-white text-lg font-bold text-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 disabled:opacity-60"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  
                  <div className="w-full sm:w-3/4">
                    <label className="block text-sm font-bold text-primary-800 mb-1.5">Feedback Guru (Opsional)</label>
                    <textarea
                      value={corrections[answer.id]?.feedback ?? ''}
                      onChange={(e) => handleCorrectionChange(answer.id, 'feedback', e.target.value)}
                      disabled={!isCompleted}
                      placeholder="Berikan masukan untuk jawaban ini..."
                      className="w-full px-4 py-2.5 rounded-xl border border-primary-200 bg-white text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-400 min-h-[60px] disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
