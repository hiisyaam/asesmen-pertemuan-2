'use client';

import { QuestionNavItem } from '@/types';

interface Props {
  items: QuestionNavItem[];
  onSelect: (num: number) => void;
}

export default function QuestionNavigator({ items, onSelect }: Props) {
  return (
    <div className="flex items-center gap-2">
      {items.map((item) => {
        let bgClass = 'bg-surface-100 text-surface-400 border-surface-200';
        let ringClass = '';

        if (item.active) {
          bgClass = 'bg-primary-500 text-white border-primary-500';
          ringClass = 'ring-2 ring-primary-200';
        } else if (item.answered) {
          bgClass = 'bg-success-50 text-success-600 border-success-500/30';
        }

        return (
          <button
            key={item.number}
            onClick={() => onSelect(item.number)}
            className={`w-10 h-10 rounded-xl border font-semibold text-sm flex items-center justify-center transition-all duration-200 hover:scale-105 ${bgClass} ${ringClass}`}
            aria-label={`Soal ${item.number}${item.answered ? ' (sudah dijawab)' : ' (belum dijawab)'}`}
          >
            {item.answered && !item.active ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              item.number
            )}
          </button>
        );
      })}
    </div>
  );
}
