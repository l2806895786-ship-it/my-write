import { useState } from 'react';
import { ShieldAlert, RefreshCw, Lightbulb, Languages, AlertCircle } from 'lucide-react';
import type { CoachFeedback, TranslatedFeedback } from '../types/writing.ts';
import { checkTextForPrivacy } from '../utils/privacyCheck.ts';

interface Step3AiHintProps {
  draftText: string;
  onChangeDraftText: (text: string) => void;
  feedback: CoachFeedback | null;
  loading: boolean;
  errorMessage: string | null;
  hintLevel: number;
  onAdvanceHint: () => void;
  onRequestFeedback: () => void;
  translation: TranslatedFeedback | null;
  translating: boolean;
  onRequestTranslation: (lang: 'ko' | 'zh') => void;
}

export function renderHighlightedText(text: string, excerpt: string) {
  if (!excerpt || !text.includes(excerpt)) {
    return <span>{text}</span>;
  }
  const index = text.indexOf(excerpt);
  const before = text.slice(0, index);
  const after = text.slice(index + excerpt.length);

  return (
    <>
      <span>{before}</span>
      <mark className="bg-amber-100 text-amber-950 rounded px-1 py-0.5 border-b-2 border-amber-500">
        {excerpt}
      </mark>
      <span>{after}</span>
    </>
  );
}

export function Step3AiHint({
  draftText,
  onChangeDraftText,
  feedback,
  loading,
  errorMessage,
  hintLevel,
  onAdvanceHint,
  onRequestFeedback,
  translation,
  translating,
  onRequestTranslation,
}: Step3AiHintProps) {
  const [miloImgError, setMiloImgError] = useState(false);
  const privacy = checkTextForPrivacy(draftText);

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
      {/* Left: Draft with Single Highlighted Excerpt (or Privacy Edit Box) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Step 3 · AI Hint</p>
              <h1 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                One Focus Point from Your Draft
              </h1>
            </div>

            {!privacy.hasPii && (
              <button
                type="button"
                onClick={onRequestFeedback}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Refresh feedback</span>
              </button>
            )}
          </div>

          {privacy.hasPii ? (
            <div className="space-y-4">
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 bg-amber-50 border border-amber-300 rounded-xl text-sm text-amber-950 leading-relaxed"
              >
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="font-semibold">{privacy.message}</p>
                  <p className="text-xs text-amber-900">
                    Your text was <strong>not</strong> sent to AI. Detected:{' '}
                    {privacy.issues.map((i) => `"${i.matchedText}"`).join(', ')}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="privacy-fix-editor" className="block text-xs font-medium text-slate-700">
                  Remove personal information below, then ask Milo:
                </label>
                <textarea
                  id="privacy-fix-editor"
                  rows={8}
                  value={draftText}
                  onChange={(e) => onChangeDraftText(e.target.value)}
                  className="w-full p-4 text-base bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-blue-700 leading-relaxed"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl text-base text-slate-900 leading-loose whitespace-pre-wrap">
                {renderHighlightedText(draftText, feedback?.targetExcerpt ?? '')}
              </div>
              {feedback?.targetExcerpt && (
                <p className="text-xs text-slate-500">
                  Highlighted focus area ({feedback.issueCategory}) — you will revise this part in
                  Step 4.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Milo AI Coaching Desk */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
              {!miloImgError ? (
                <img
                  src="/src/assets/images/milo_coach_avatar_1795745686737.jpg"
                  alt="Milo the English writing coach"
                  referrerPolicy="no-referrer"
                  onError={() => setMiloImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm font-bold text-slate-700">
                  M
                </div>
              )}
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Milo · Writing Coach</h2>
              <p className="text-xs text-slate-500">
                Praise 1 <span aria-hidden="true">·</span> Fix 1 <span aria-hidden="true">·</span>{' '}
                Question 1
              </p>
            </div>
          </div>

          {privacy.hasPii ? (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 leading-relaxed">
              Milo is waiting until personal information is removed from your draft. Once removed,
              tap &ldquo;Ask Milo&rdquo; to get your one-point coaching hint.
            </div>
          ) : loading ? (
            <div className="space-y-3 py-4" aria-busy="true">
              <div className="h-4 bg-slate-100 rounded w-3/4 animate-pulse" />
              <div className="h-4 bg-slate-100 rounded w-full animate-pulse" />
              <div className="h-4 bg-slate-100 rounded w-5/6 animate-pulse" />
              <p className="text-xs text-slate-500 pt-1">Milo is reading your draft carefully...</p>
            </div>
          ) : feedback ? (
            <div className="space-y-4">
              {errorMessage && (
                <div className="flex items-start gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
                  <AlertCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-3 divide-y divide-slate-100">
                <div className="pt-1">
                  <p className="text-xs font-semibold text-emerald-700 mb-1">1. Praise</p>
                  <p className="text-sm text-slate-800 leading-relaxed">{feedback.praise}</p>
                </div>

                <div className="pt-3">
                  <p className="text-xs font-semibold text-amber-700 mb-1">
                    2. One Point to Fix ({feedback.issueCategory})
                  </p>
                  <p className="text-sm text-slate-800 leading-relaxed">{feedback.fix}</p>
                </div>

                <div className="pt-3">
                  <p className="text-xs font-semibold text-blue-700 mb-1">3. Guiding Question</p>
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">
                    {feedback.question}
                  </p>
                </div>
              </div>

              {/* Hint Ladder */}
              <div className="pt-2 space-y-3">
                {activeHintText && (
                  <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
                    <p className="text-xs font-semibold text-blue-800">
                      Hint {hintLevel} of 3
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed">{activeHintText}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onAdvanceHint}
                    disabled={hintLevel >= 3}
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

                  <button
                    type="button"
                    onClick={() => onRequestTranslation('ko')}
                    disabled={translating}
                    className="min-h-[40px] px-3 py-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>한국어 도움</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRequestTranslation('zh')}
                    disabled={translating}
                    className="min-h-[40px] px-3 py-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>中文帮助</span>
                  </button>
                </div>

                {translating && (
                  <p className="text-xs text-slate-500">Loading explanation...</p>
                )}

                {translation && !translating && (
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs text-slate-700 leading-relaxed">
                    <p className="font-semibold text-slate-900">
                      {translation.language === 'ko' ? '한국어 설명' : '中文解释'}
                    </p>
                    <p>
                      <strong className="text-slate-800">Praise:</strong> {translation.praise}
                    </p>
                    <p>
                      <strong className="text-slate-800">Fix:</strong> {translation.fix}
                    </p>
                    <p>
                      <strong className="text-slate-800">Question:</strong> {translation.question}
                    </p>
                    {translation.activeHint && (
                      <p>
                        <strong className="text-slate-800">Hint:</strong> {translation.activeHint}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRequestFeedback}
              className="w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
            >
              Ask Milo for One Hint
            </button>
          )}

          {/* Mandatory Disclaimer */}
          <p className="pt-3 border-t border-slate-100 text-xs text-slate-500">
            AI can be wrong. If unsure, check a dictionary or textbook. Sample paragraphs are shown
            only at Step 5.
          </p>
        </div>
      </div>
    </div>
  );
}
