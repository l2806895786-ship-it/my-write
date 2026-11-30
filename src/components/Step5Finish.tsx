import { useState } from 'react';
import type { User } from 'firebase/auth';
import { BookOpen, CheckCircle2, Save, LogIn } from 'lucide-react';
import type { CoachFeedback, WritingLevel, WritingTopic } from '../types/writing.ts';
import { computeWordDiff } from '../utils/textDiff.ts';

interface Step5FinishProps {
  topic: WritingTopic;
  writingLevel: WritingLevel;
  nextRecommendedLevel: WritingLevel;
  firstDraft: string;
  finalText: string;
  feedback: CoachFeedback | null;
  hintsUsed: number;
  hintLevelReached: number;
  reflectionChanged: string;
  reflectionLearned: string;
  reflectionAiHelp: string;
  onChangeReflectionChanged: (val: string) => void;
  onChangeReflectionLearned: (val: string) => void;
  onChangeReflectionAiHelp: (val: string) => void;
  user: User | null;
  onSignIn: () => void;
  saving: boolean;
  savedRecordId: string | null;
  saveError: string | null;
  onSaveRecord: () => void;
  onStartNewSession: () => void;
  onGoToRecords: () => void;
}

export function Step5Finish({
  topic,
  writingLevel,
  nextRecommendedLevel,
  firstDraft,
  finalText,
  feedback,
  hintsUsed,
  hintLevelReached,
  reflectionChanged,
  reflectionLearned,
  reflectionAiHelp,
  onChangeReflectionChanged,
  onChangeReflectionLearned,
  onChangeReflectionAiHelp,
  user,
  onSignIn,
  saving,
  savedRecordId,
  saveError,
  onSaveRecord,
  onStartNewSession,
  onGoToRecords,
}: Step5FinishProps) {
  const [showSample, setShowSample] = useState(false);
  const diff = computeWordDiff(firstDraft, finalText);

  return (
    <div className="space-y-6">
      {/* Header + AI Assistance Summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Step 5 · Finish <span aria-hidden="true">·</span> {topic.title}
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
            Compare, Reflect, and Save
          </h1>
        </div>
        <div className="text-xs text-slate-600 font-mono-tabular flex flex-wrap items-center gap-2">
          <span>Level {writingLevel}</span>
          <span aria-hidden="true">·</span>
          <span>{hintsUsed} hints used</span>
          <span aria-hidden="true">·</span>
          <span>Next task: Level {nextRecommendedLevel}</span>
        </div>
      </div>

      {/* Before / After Side-by-Side Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Before · First Draft</h2>
            <span className="text-xs text-slate-500">Original writing</span>
          </div>
          <p className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
            {diff.beforeTokens.map((tok, idx) => (
              <span
                key={idx}
                className={
                  tok.type === 'removed'
                    ? 'bg-rose-100 text-rose-900 line-through px-0.5 rounded mx-0.5'
                    : 'mr-1'
                }
              >
                {tok.text}
              </span>
            ))}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">After · Final Writing</h2>
            <span className="text-xs text-emerald-700 font-medium">
              {diff.changedCount} word edits highlighted
            </span>
          </div>
          <p className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 leading-relaxed whitespace-pre-wrap">
            {diff.afterTokens.map((tok, idx) => (
              <span
                key={idx}
                className={
                  tok.type === 'added'
                    ? 'bg-emerald-100 text-emerald-950 font-medium px-1 rounded mx-0.5'
                    : 'mr-1'
                }
              >
                {tok.text}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* AI Assistance Summary + See a Sample (Step 5 ONLY) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Reflection Form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Personal Reflection</h2>

          <label className="block space-y-1.5">
            <span className="block text-sm font-medium text-slate-800">
              1. What did I change?
            </span>
            <textarea
              rows={2}
              value={reflectionChanged}
              onChange={(e) => onChangeReflectionChanged(e.target.value)}
              maxLength={1500}
              placeholder="Example: I added 'to' after 'want' and connected two ideas with 'however'."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-blue-700"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block text-sm font-medium text-slate-800">
              2. What did I learn?
            </span>
            <textarea
              rows={2}
              value={reflectionLearned}
              onChange={(e) => onChangeReflectionLearned(e.target.value)}
              maxLength={1500}
              placeholder="Example: I learned how to express my reasons more clearly."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-blue-700"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block text-sm font-medium text-slate-800">
              3. What did AI help me with?
            </span>
            <textarea
              rows={2}
              value={reflectionAiHelp}
              onChange={(e) => onChangeReflectionAiHelp(e.target.value)}
              maxLength={1500}
              placeholder="Example: Milo asked a question about verb forms so I could fix it myself."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-blue-700"
            />
          </label>
        </div>

        {/* AI Help Transparency + Sample + Save */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">AI Helped Me With</h2>
            <div className="text-xs text-slate-600 space-y-1.5 leading-relaxed">
              <p>
                <strong className="text-slate-800">Writing Support Level:</strong> Level{' '}
                {writingLevel}
              </p>
              <p>
                <strong className="text-slate-800">Hints Used:</strong> {hintsUsed} (Ladder stage{' '}
                {hintLevelReached} of 3)
              </p>
              {feedback && (
                <p>
                  <strong className="text-slate-800">Focus Point:</strong> {feedback.issueCategory}{' '}
                  — {feedback.fix}
                </p>
              )}
              <p>
                <strong className="text-slate-800">Next Recommended Level:</strong> Level{' '}
                {nextRecommendedLevel}
                {nextRecommendedLevel > writingLevel
                  ? ' (Level up!)'
                  : nextRecommendedLevel < writingLevel
                    ? ' (Extra support)'
                    : ' (Keep practicing)'}
              </p>
            </div>
          </div>

          {/* Sample Paragraph (ONLY on Step 5) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-slate-900">Model Paragraph</h2>
              <button
                type="button"
                onClick={() => setShowSample((prev) => !prev)}
                className="min-h-[36px] px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showSample ? 'Hide sample' : 'See a sample'}</span>
              </button>
            </div>
            {showSample ? (
              <p className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed">
                {topic.sampleParagraph}
              </p>
            ) : (
              <p className="text-xs text-slate-500">
                Now that you finished rewriting, you can compare your work with a CEFR{' '}
                {topic.cefrLevel} sample paragraph.
              </p>
            )}
          </div>

          {/* Save Record Action */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
            {saveError && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                {saveError}
              </p>
            )}

            {savedRecordId ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Saved to My Records!</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onGoToRecords}
                    className="min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
                  >
                    View My Records
                  </button>
                  <button
                    type="button"
                    onClick={onStartNewSession}
                    className="min-h-[44px] px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                  >
                    Write Another Topic
                  </button>
                </div>
              </div>
            ) : user ? (
              <button
                type="button"
                onClick={onSaveRecord}
                disabled={saving}
                className="w-full min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{saving ? 'Saving record...' : 'Save to My Records'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="w-full min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Log in with Google to Save</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
