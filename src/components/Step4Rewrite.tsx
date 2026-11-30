import { CheckCircle2, Lightbulb, ShieldAlert, Sparkles } from 'lucide-react';
import type { CoachFeedback, RewriteCheckResult } from '../types/writing.ts';
import { checkTextForPrivacy } from '../utils/privacyCheck.ts';
import { countSentences, countWords } from '../utils/textDiff.ts';
import { renderHighlightedText } from './Step3AiHint.tsx';

interface Step4RewriteProps {
  firstDraft: string;
  rewriteText: string;
  onChangeRewriteText: (text: string) => void;
  feedback: CoachFeedback | null;
  hintLevel: number;
  onAdvanceHint: () => void;
  checking: boolean;
  rewriteResult: RewriteCheckResult | null;
  onCheckRewrite: () => void;
}

export function Step4Rewrite({
  firstDraft,
  rewriteText,
  onChangeRewriteText,
  feedback,
  hintLevel,
  onAdvanceHint,
  checking,
  rewriteResult,
  onCheckRewrite,
}: Step4RewriteProps) {
  const words = countWords(rewriteText);
  const sentences = countSentences(rewriteText);
  const privacy = checkTextForPrivacy(rewriteText);

  const activeHintText =
    hintLevel === 1
      ? feedback?.hint1
      : hintLevel === 2
        ? feedback?.hint2
        : hintLevel >= 3
          ? feedback?.hint3
          : undefined;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Original Reference + Rewrite Editor */}
      <div className="lg:col-span-7 space-y-5">
        {/* Read-only First Draft Reference */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Original Draft (Saved Safely)
            </h2>
            <span className="text-xs text-slate-500">Read-only reference</span>
          </div>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
            {renderHighlightedText(firstDraft, feedback?.targetExcerpt ?? '')}
          </div>
        </div>

        {/* New Writing Editor */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">Step 4 · Rewrite</p>
              <h1 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                Revise Your Paragraph Yourself
              </h1>
            </div>
            <div className="flex items-center gap-2.5 text-xs font-mono-tabular text-slate-600">
              <span>{words} words</span>
              <span aria-hidden="true">·</span>
              <span>{sentences} sentences</span>
            </div>
          </div>

          <textarea
            value={rewriteText}
            onChange={(e) => onChangeRewriteText(e.target.value)}
            maxLength={5000}
            rows={9}
            aria-label="Rewritten English paragraph editor"
            placeholder="Edit and improve your paragraph here..."
            className="w-full p-4 text-base bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-blue-700 leading-relaxed resize-y min-h-[220px]"
          />

          {privacy.hasPii && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950"
            >
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-medium">{privacy.message}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onCheckRewrite}
              disabled={checking || privacy.hasPii || rewriteText.trim().length === 0}
              className="min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{checking ? 'Checking rewrite...' : 'Check My Rewrite'}</span>
            </button>

            <span className="text-xs text-slate-500">
              {rewriteResult?.fixed
                ? 'Status: Main point improved'
                : rewriteResult
                  ? 'Status: Needs one more look'
                  : 'Status: Ready to check'}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Milo's Guidance & Progress */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Keep This Focus Point in Mind
          </h2>

          {feedback && (
            <div className="space-y-3 text-sm leading-relaxed">
              <div>
                <p className="text-xs font-semibold text-amber-700 mb-0.5">
                  Focus ({feedback.issueCategory})
                </p>
                <p className="text-slate-700">{feedback.fix}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-blue-700 mb-0.5">Guiding Question</p>
                <p className="font-medium text-slate-900">{feedback.question}</p>
              </div>
            </div>
          )}

          {activeHintText && (
            <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
              <p className="text-xs font-semibold text-blue-800">Hint {hintLevel} of 3</p>
              <p className="text-sm text-slate-800 leading-relaxed">{activeHintText}</p>
            </div>
          )}

          <button
            type="button"
            onClick={onAdvanceHint}
            disabled={hintLevel >= 3 || !feedback}
            className="min-h-[40px] px-3.5 py-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {hintLevel === 0
                ? 'Show Hint 1'
                : hintLevel < 3
                  ? `Need Hint ${hintLevel + 1}?`
                  : 'All 3 hints shown'}
            </span>
          </button>

          {rewriteResult && (
            <div
              className={`p-4 rounded-xl border space-y-1.5 ${
                rewriteResult.fixed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold">
                {rewriteResult.fixed && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                )}
                <span>{rewriteResult.fixed ? 'Great improvement!' : 'Almost there'}</span>
              </div>
              <p className="text-sm leading-relaxed">{rewriteResult.praise}</p>
              <p className="text-xs leading-relaxed opacity-90">{rewriteResult.guidance}</p>
            </div>
          )}

          <p className="pt-3 border-t border-slate-100 text-xs text-slate-500">
            AI can be wrong. Sample paragraphs stay hidden until Step 5 so you build skill
            independently.
          </p>
        </div>
      </div>
    </div>
  );
}
