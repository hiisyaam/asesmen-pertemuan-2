// ============================================================
// Timer Utilities
// ============================================================

/**
 * Calculate remaining seconds from a deadline ISO string
 */
export function getRemainingSeconds(deadlineAt: string): number {
  const deadline = new Date(deadlineAt).getTime();
  const now = Date.now();
  const diff = Math.max(0, Math.floor((deadline - now) / 1000));
  return diff;
}

/**
 * Format seconds into MM:SS display
 */
export function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Get timer urgency level for visual styling
 */
export function getTimerUrgency(remainingSeconds: number): 'normal' | 'warning' | 'critical' {
  if (remainingSeconds <= 60) return 'critical';
  if (remainingSeconds <= 300) return 'warning';
  return 'normal';
}
