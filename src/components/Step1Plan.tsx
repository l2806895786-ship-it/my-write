import { Plus, Check } from 'lucide-react';
import type { WritingLevel, WritingTopic } from '../types/writing.ts';

interface Step1PlanProps {
  topic: WritingTopic;
  writingLevel: WritingLevel;
  guidingAnswers: [string, string, string];
  onUpdateGuidingAnswer: (index: 0 | 1 | 2, value: string) => void;
  selectedKeywords: string[];
  onToggleKeyword: (word: string) => void;
  planNotes: string;
  onChangePlanNotes: (notes: string) => void;
}

export function Step1Plan({
  topic,
  writingLevel,
  guidingAnswers,
  onUpdateGuidingAnswer,
  selectedKeywords,
  onToggleKeyword,
  planNotes,
  onChangePlanNotes,
}: Step1PlanProps) {
  const allSuggestedWords = Array.from(
    new Set([...topic.level2Connectors, ...topic.level2Keywords, ...topic.level1Vocab])
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Topic & 3 Guiding Questions */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-2">
          <p className="text-xs font-medium text-slate-500">
            Step 1 · Plan <span aria-hidden="true">·</span> CEFR {topic.cefrLevel}
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900">{topic.title}</h1>
          <p className="text-sm text-slate-600 leading-relaxed">{topic.description}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">Three Guiding Questions</h2>
            <p className="text-xs text-slate-500">
              Jot down short phrases or English words to organize your thoughts before drafting.
            </p>
          </div>

          <div className="space-y-4">
            {topic.guidingQuestions.map((q, idx) => {
              const typedIdx = idx as 0 | 1 | 2;
              return (
                <label key={q} className="block space-y-1.5">
                  <span className="block text-sm font-medium text-slate-800">
                    {idx + 1}. {q}
                  </span>
                  <input
                    type="text"
                    value={guidingAnswers[typedIdx]}
                    onChange={(e) => onUpdateGuidingAnswer(typedIdx, e.target.value)}
                    placeholder="Write a short note in English..."
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-700"
                  />
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Keyword Collection & Idea Notes */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">Keyword Collection</h2>
            <span className="text-xs font-mono-tabular text-slate-500">
              {selectedKeywords.length}/15 selected
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {writingLevel === 3
              ? 'Level 3 encourages independent writing, or tap any connector you want to remember.'
              : 'Tap connectors and topic words you want to use in your paragraph.'}
          </p>

          <div className="flex flex-wrap gap-2">
            {allSuggestedWords.map((word) => {
              const selected = selectedKeywords.includes(word);
              return (
                <button
                  key={word}
                  type="button"
                  onClick={() => onToggleKeyword(word)}
                  disabled={!selected && selectedKeywords.length >= 15}
                  className={`min-h-[36px] px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300 disabled:opacity-40'
                  }`}
                >
                  {selected ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  )}
                  <span>{word}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
          <label htmlFor="plan-notes" className="block text-base font-semibold text-slate-900">
            Free Idea Notes
          </label>
          <p className="text-xs text-slate-500">
            Optional outline or order of your ideas (First → Reason → Example → Finally).
          </p>
          <textarea
            id="plan-notes"
            rows={5}
            value={planNotes}
            onChange={(e) => onChangePlanNotes(e.target.value)}
            maxLength={2000}
            placeholder="Example: First, I want to talk about why English writing matters for my classes..."
            className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-700 leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
}
