'use client';

interface BadgeProps {
  variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  children: React.ReactNode;
  dot?: boolean;
}

export default function Badge({ variant, children, dot = true }: BadgeProps) {
  const styles = {
    success: 'bg-success-50 text-success-600 border-success-500/20',
    warning: 'bg-warning-50 text-warning-600 border-warning-500/20',
    danger: 'bg-danger-50 text-danger-600 border-danger-500/20',
    info: 'bg-primary-50 text-primary-600 border-primary-500/20',
    neutral: 'bg-surface-100 text-surface-600 border-surface-200',
  };

  const dotStyles = {
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    danger: 'bg-danger-500',
    info: 'bg-primary-500',
    neutral: 'bg-surface-400',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${styles[variant]}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotStyles[variant]}`} />}
      {children}
    </span>
  );
}
