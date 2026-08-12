'use client';

import { Suspense } from 'react';
import LoadingState from '@/components/ui/LoadingState';
import QuizClient from './QuizClient';

export default function QuizPage() {
  return (
    <Suspense fallback={<LoadingState message="Memuat soal..." />}>
      <QuizClient />
    </Suspense>
  );
}
