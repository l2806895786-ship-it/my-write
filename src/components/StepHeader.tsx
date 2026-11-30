import { Home } from 'lucide-react';
import type { WritingLevel, WritingStep } from '../types/writing.ts';

interface StepHeaderProps {
  currentStep: WritingStep;
  writingLevel: WritingLevel;
  topicTitle: string;
  onGoHome: () => void;
  onSelectStep: (step: WritingStep) => void;
  canVisitStep: (step: WritingStep) => boolean;
}

const STEPS: { step: WritingStep; label: string }[] = [
  { step: 1, label: 'Plan' },
  { step: 2, label: 'Draft' },
  { step: 3, label: 'AI Hint' },
  { step: 4, label: 'Rewrite' },
  { step: 5, label: 'Finish' },
];

const LEVEL_NAMES: Record<WritingLevel, string> = {
  1: 'Level 1 · Guided',
  2: 'Level 2 · Keywords',
  3: 'Level 3 · Independent',
};

export function StepHeader({
  currentStep,
  writingLevel,
  topicTitle,
  onGoHome,
  onSelectStep,
  canVisitStep,
}: StepHeaderProps) {
  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onGoHome}
            aria-label="Back to Home"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shrink-0 cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 truncate">
              {LEVEL_NAMES[writingLevel]} <span aria-hidden="true">·</span> {topicTitle}
            </p>
          </div>
        </div>

        {/* 5-step stepper */}
        <ol className="flex items-center gap-1 sm:gap-2 overflow-x-auto" aria-label="Writing Steps">
          {STEPS.map(({ step, label }) => {
            const isCurrent = step === currentStep;
            const isCompleted = step < currentStep;
            const allowed = canVisitStep(step);
            return (
              <li key={step} className="shrink-0">
                <button
                  type="button"
                  disabled={!allowed}
                  onClick={() => allowed && onSelectStep(step)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    isCurrent
                      ? 'bg-blue-700 text-white'
                      : isCompleted
                        ? 'bg-slate-100 text-slate-900 hover:bg-slate-200 cursor-pointer'
                        : allowed
                          ? 'text-slate-600 hover:bg-slate-100 cursor-pointer'
                          : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span className="font-mono-tabular mr-1">{step}.</span>
                  {label}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
