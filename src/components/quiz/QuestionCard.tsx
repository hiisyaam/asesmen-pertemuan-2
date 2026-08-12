'use client';

import { Question, ClassificationOption } from '@/types';

interface TextQuestionProps {
  question: Question;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}

export function TextQuestion({ question, value, onChange, disabled }: TextQuestionProps) {
  const isLong = question.question_number === 2;

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <p className="text-base sm:text-lg text-surface-800 leading-relaxed font-medium">
          {question.question_text}
        </p>
      </div>

      {question.question_number === 2 && (
        <div className="mb-3 p-3 bg-primary-50 rounded-xl border border-primary-100">
          <p className="text-sm text-primary-700">
            Identifikasi aspek PLB yang tidak diterapkan dengan baik. Jelaskan alasanmu. Kemudian berikan solusi.
          </p>
        </div>
      )}

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Tulis jawabanmu di sini..."
        className={`w-full px-4 py-3 rounded-xl border border-surface-200 bg-white text-surface-800
          placeholder:text-surface-400 transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400
          hover:border-surface-300 resize-y
          disabled:bg-surface-50 disabled:cursor-not-allowed
          ${isLong ? 'min-h-[200px]' : 'min-h-[120px]'}`}
      />

      {isLong && (
        <p className="mt-2 text-xs text-surface-400">
          Gunakan alasan yang jelas dan hubungkan jawabanmu dengan 7 Aspek PLB.
        </p>
      )}
    </div>
  );
}

interface ClassificationQuestionProps {
  question: Question;
  value: Record<string, string>;
  onChange: (val: Record<string, string>) => void;
  disabled?: boolean;
}

export function ClassificationQuestion({ question, value, onChange, disabled }: ClassificationQuestionProps) {
  const options = question.options as ClassificationOption[];

  const handleSelect = (optionId: string, choice: string) => {
    onChange({ ...value, [optionId]: choice });
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-5">
        <p className="text-base sm:text-lg text-surface-800 leading-relaxed font-medium">
          {question.question_text}
        </p>
      </div>

      <div className="space-y-4">
        {options.map((option, idx) => (
          <div key={option.id} className="card-static p-4 sm:p-5">
            <p className="text-sm sm:text-base text-surface-700 mb-3 leading-relaxed">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-primary-50 text-primary-600 text-xs font-bold mr-2 flex-shrink-0">
                {idx + 1}
              </span>
              {option.text}
            </p>
            <div className="flex flex-wrap gap-2 ml-8">
              {option.choices.map((choice) => {
                const selected = value[option.id] === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => !disabled && handleSelect(option.id, choice)}
                    disabled={disabled}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-200
                      ${selected
                        ? 'bg-primary-500 text-white border-primary-500 shadow-sm'
                        : 'bg-white text-surface-600 border-surface-200 hover:border-primary-300 hover:bg-primary-50'
                      }
                      disabled:opacity-50 disabled:cursor-not-allowed`}
                    aria-pressed={selected}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
