'use client';

import { useEffect, useState } from 'react';
import { formatTime, getRemainingSeconds, getTimerUrgency } from '@/lib/timer/utils';

interface Props {
  deadlineAt: string;
  onExpired: () => void;
}

export default function Timer({ deadlineAt, onExpired }: Props) {
  const [remaining, setRemaining] = useState(() => getRemainingSeconds(deadlineAt));

  useEffect(() => {
    // Re-sync on mount (handles browser refresh)
    setRemaining(getRemainingSeconds(deadlineAt));

    const interval = setInterval(() => {
      const secs = getRemainingSeconds(deadlineAt);
      setRemaining(secs);

      if (secs <= 0) {
        clearInterval(interval);
        onExpired();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [deadlineAt, onExpired]);

  const urgency = getTimerUrgency(remaining);

  const urgencyStyles = {
    normal: 'text-surface-700 bg-surface-50',
    warning: 'text-warning-600 bg-warning-50 border-warning-500/20',
    critical: 'text-danger-600 bg-danger-50 border-danger-500/20 animate-pulse-danger',
  };

  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-300 ${urgencyStyles[urgency]}`}>
      <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div className="flex flex-col">
        <span className="text-[10px] font-medium uppercase tracking-wider opacity-70 leading-none">Sisa waktu</span>
        <span className="text-lg font-bold tabular-nums leading-tight">{formatTime(remaining)}</span>
      </div>
    </div>
  );
}
