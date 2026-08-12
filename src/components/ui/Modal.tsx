'use client';

import { ReactNode, useEffect } from 'react';

interface ModalProps {
  open: boolean;
  onClose?: () => void;
  children: ReactNode;
  maxWidth?: string;
}

export default function Modal({ open, onClose, children, maxWidth = 'max-w-md' }: ModalProps) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 glass-overlay animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Modal content */}
      <div
        className={`relative bg-white rounded-2xl shadow-[var(--shadow-modal)] ${maxWidth} w-full p-6 sm:p-8 animate-fade-in-scale z-10`}
        role="dialog"
        aria-modal="true"
      >
        {children}
      </div>
    </div>
  );
}
