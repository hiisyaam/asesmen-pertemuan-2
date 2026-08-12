'use client';

import { useSearchParams } from 'next/navigation';
import { QUIZ_TITLE } from '@/data/quiz-config';

export default function CompletedClient() {
  const searchParams = useSearchParams();
  const status = searchParams.get('status');
  const isExpired = status === 'expired';

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full animate-slide-up">
        <div className="card-static p-8 sm:p-10 text-center">
          {/* Icon */}
          <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${
            isExpired ? 'bg-warning-50' : 'bg-success-50'
          }`}>
            {isExpired ? (
              <svg className="w-10 h-10 text-warning-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-10 h-10 text-success-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
          </div>

          <h1 className="text-2xl font-bold text-surface-900 mb-2">
            {isExpired ? 'Waktu Pengerjaan Telah Habis' : 'Jawaban Berhasil Dikumpulkan!'}
          </h1>

          <p className="text-surface-500 mb-8 leading-relaxed">
            {isExpired
              ? 'Jawaban yang berhasil tersimpan telah dikumpulkan secara otomatis.'
              : 'Terima kasih sudah mengerjakan asesmen ini. Jawaban kamu sudah tersimpan dengan aman.'}
          </p>

          <div className="bg-surface-50 rounded-xl p-4 mb-8">
            <p className="text-sm text-surface-600">
              <span className="font-semibold">{QUIZ_TITLE}</span>
              <br />
              <span className="text-surface-400">Komunikasi Informatika, Keterampilan Generik, dan Metakognitif</span>
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-sm text-surface-400">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
            Sesi pengerjaan sudah ditutup
          </div>
        </div>
      </div>
    </main>
  );
}
