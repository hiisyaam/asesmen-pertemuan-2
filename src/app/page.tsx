'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { aliasSchema } from '@/lib/validation/schemas';
import { QUIZ_TITLE, QUIZ_SUBTITLE } from '@/data/quiz-config';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';

export default function LandingPage() {
  const router = useRouter();
  const [alias, setAlias] = useState('');
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleContinue = useCallback(() => {
    const result = aliasSchema.safeParse(alias);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setError('');
    setShowConfirm(true);
  }, [alias]);

  const handleStart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alias: alias.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Gagal memulai sesi');
        setShowConfirm(false);
        setLoading(false);
        return;
      }

      // Store session ID in localStorage for resume capability
      localStorage.setItem('quiz_session_id', data.session.id);
      localStorage.setItem('quiz_alias', alias.trim());

      router.push(`/quiz?session=${data.session.id}`);
    } catch {
      setError('Koneksi gagal. Periksa internet kamu.');
      setShowConfirm(false);
      setLoading(false);
    }
  }, [alias, router]);

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-slide-up">
        {/* Logo / Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
        </div>

        {/* Card */}
        <div className="card-static p-8 sm:p-10">
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-surface-900 mb-2">
              {QUIZ_TITLE}
            </h1>
            <p className="text-sm sm:text-base text-surface-500 leading-relaxed">
              {QUIZ_SUBTITLE}
            </p>
          </div>

          <div className="space-y-5">
            <Input
              label="Nama Alias"
              placeholder="Masukkan nama aliasmu"
              value={alias}
              onChange={(e) => {
                setAlias(e.target.value);
                if (error) setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleContinue()}
              error={error}
              helperText="Gunakan nama panggilan atau inisialmu"
              id="alias-input"
              autoFocus
              maxLength={50}
            />

            <Button
              onClick={handleContinue}
              fullWidth
              size="lg"
              id="btn-continue"
            >
              Lanjutkan
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Button>
          </div>

          {/* Decorative footer */}
          <div className="mt-8 pt-6 border-t border-surface-100 text-center">
            <p className="text-xs text-surface-400">
              Pastikan koneksi internet stabil sebelum memulai
            </p>
          </div>
        </div>

        {/* Teacher link */}
        <div className="mt-4 text-center">
          <button
            onClick={() => router.push('/teacher')}
            className="text-xs text-surface-400 hover:text-primary-500 transition-colors"
          >
            Masuk sebagai Guru →
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal open={showConfirm} onClose={() => !loading && setShowConfirm(false)}>
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-surface-900 mb-1">Sudah siap?</h2>
        </div>

        <div className="bg-surface-50 rounded-xl p-4 mb-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-surface-500">Nama</span>
            <span className="font-semibold text-surface-800">{alias.trim()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-surface-500">Jumlah Soal</span>
            <span className="font-semibold text-surface-800">4 soal</span>
          </div>
          <div className="flex justify-between">
            <span className="text-surface-500">Waktu Pengerjaan</span>
            <span className="font-semibold text-surface-800">25 menit</span>
          </div>
        </div>

        <div className="bg-warning-50 rounded-xl p-3 mb-6 flex items-start gap-2">
          <svg className="w-5 h-5 text-warning-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-xs text-warning-700">
            Timer akan dimulai setelah kamu menekan &ldquo;Mulai Mengerjakan&rdquo;. Pastikan koneksi internet kamu stabil.
          </p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => setShowConfirm(false)}
            disabled={loading}
            fullWidth
            id="btn-back"
          >
            Kembali
          </Button>
          <Button
            onClick={handleStart}
            loading={loading}
            fullWidth
            id="btn-start"
          >
            Mulai Mengerjakan
          </Button>
        </div>
      </Modal>
    </main>
  );
}
