'use client';

export default function LoadingState({ message = 'Memuat...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="relative w-12 h-12 mb-4">
        <div className="absolute inset-0 rounded-full border-4 border-surface-100" />
        <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin-slow" />
      </div>
      <p className="text-sm text-surface-500 font-medium">{message}</p>
    </div>
  );
}
