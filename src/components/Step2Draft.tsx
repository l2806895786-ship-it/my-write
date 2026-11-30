import { ShieldAlert, PlusCircle } from 'lucide-react';
import type { WritingLevel, WritingTopic } from '../types/writing.ts';
import { checkTextForPrivacy } from '../utils/privacyCheck.ts';
import { countSentences, countWords } from '../utils/textDiff.ts';

interface Step2DraftProps {
  topic: WritingTopic;
  writingLevel: WritingLevel;
  draftText: string;
  onChangeDraftText: (text: string) => void;
  selectedKeywords: string[];
  guidingAnswers: [string, string, string];
  planNotes: string;
}

export function Step2Draft({
  topic,
  writingLevel,
  draftText,
  onChangeDraftText,
  selectedKeywords,
  guidingAnswers,
  planNotes,
}: Step2DraftProps) {
  const words = countWords(draftText);
  const sentences = countSentences(draftText);
  const privacy = checkTextForPrivacy(draftText);

  const insertSnippet = (snippet: string) => {
    const trimmed = draftText.trimEnd();
    const separator = trimmed.length === 0 ? '' : trimmed.endsWith('\n') ? '' : ' ';
    onChangeDraftText(`${trimmed}${separator}${snippet}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Main English Writing Editor */}
      <div className="lg:col-span-8 space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Step 2 · Draft <span aria-hidden="true">·</span> {topic.title}
              </p>
              <h1 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                Write Your First Draft
              </h1>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-600 font-mono-tabular">
              <span>{words} words</span>
              <span aria-hidden="true">·</span>
              <span className={sentences >= 6 && sentences <= 8 ? 'text-emerald-700 font-medium' : ''}>
                {sentences} / 6–8 sentences
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Focus on sharing your ideas clearly in 6 to 8 sentences. Do not worry about being
            perfect yet—you will get one helpful hint from Milo in the next step.
          </p>

          <textarea
            value={draftText}
            onChange={(e) => onChangeDraftText(e.target.value)}
            maxLength={5000}
            rows={11}
            aria-label="English paragraph draft editor"
            placeholder="Start writing your paragraph in English here..."
            className="w-full p-4 text-base bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-700 leading-relaxed resize-y min-h-[250px]"
          />

          {privacy.hasPii && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 leading-relaxed"
            >
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">{privacy.message}</p>
                <p className="text-amber-900">
                  Detected:{' '}
                  {privacy.issues.map((i) => `"${i.matchedText}"`).join(', ')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Level-based Scaffolding & Plan Reference */}
      <div className="lg:col-span-4 space-y-4">
        {writingLevel === 1 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Level 1 · Guided Sentence Frames
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Tap any frame to add it to your draft, then replace ___ with your own words.
              </p>
            </div>
            <div className="space-y-2">
              {topic.level1Frames.map((frame) => (
                <button
                  key={frame}
                  type="button"
                  onClick={() => insertSnippet(frame)}
                  className="w-full text-left p-2.5 text-xs text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg flex items-start justify-between gap-2 transition-colors cursor-pointer"
                >
                  <span className="leading-relaxed">{frame}</span>
                  <PlusCircle className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-xs font-medium text-slate-700">Helpful Words</p>
              <div className="flex flex-wrap gap-1.5">
                {topic.level1Vocab.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => insertSnippet(word)}
                    className="px-2.5 py-1 text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md text-slate-700 cursor-pointer"
                  >
                    + {word}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {writingLevel === 2 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Level 2 · Keyword &amp; Connector Support
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Build your own sentences using connectors and your planned keywords.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-700">Recommended Connectors</p>
              <div className="flex flex-wrap gap-1.5">
                {topic.level2Connectors.map((conn) => (
                  <button
                    key={conn}
                    type="button"
                    onClick={() => insertSnippet(conn)}
                    className="px-2.5 py-1 text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md text-slate-800 cursor-pointer"
                  >
                    + {conn}
                  </button>
                ))}
              </div>
            </div>
            {selectedKeywords.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="text-xs font-medium text-slate-700">Your Collected Keywords</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedKeywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => insertSnippet(kw)}
                      className="px-2.5 py-1 text-xs bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md text-blue-900 cursor-pointer"
                    >
                      + {kw}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {writingLevel === 3 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Level 3 · Independent Writing
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              You are writing independently without sentence frames or keyword prompts. Aim for 6 to
              8 clear sentences with smooth transitions.
            </p>
          </div>
        )}

        {/* Plan Notes Reference */}
        {(guidingAnswers.some((a) => a.trim().length > 0) || planNotes.trim().length > 0) && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Your Step 1 Plan Notes</h2>
            <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
              {guidingAnswers.map((ans, idx) =>
                ans.trim() ? (
                  <p key={idx}>
                    <span className="font-medium text-slate-800">{idx + 1}.</span> {ans}
                  </p>
                ) : null
              )}
              {planNotes.trim() && (
                <p className="pt-2 border-t border-slate-100 whitespace-pre-wrap">{planNotes}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
