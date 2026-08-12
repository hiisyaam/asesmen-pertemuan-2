'use client';

import { Suspense } from 'react';
import LoadingState from '@/components/ui/LoadingState';
import CompletedClient from './CompletedClient';

export default function CompletedPage() {
  return (
    <Suspense fallback={<LoadingState message="Memuat..." />}>
      <CompletedClient />
    </Suspense>
  );
}
