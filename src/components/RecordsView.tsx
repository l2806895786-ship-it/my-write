import { useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, ChevronUp, Lock, Search } from 'lucide-react';
import type { WritingRecord } from '../types/writing.ts';

interface RecordsViewProps {
  mode: 'student' | 'teacher';
  user: User | null;
  records: WritingRecord[];
  loading: boolean;
  onSignIn: () => void;
  onStartWriting: () => void;
}

export function RecordsView({
  mode,
  user,
  records,
  loading,
  onSignIn,
  onStartWriting,
}: RecordsViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  if (!user) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {mode === 'teacher' ? 'Teacher View' : 'My Writing Records'}
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Please log in with your Google account to view your saved writing drafts, reflections,
            and progress.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
          >
            Log in with Google
          </button>
        </div>
      </main>
    );
  }

  const filteredRecords = records.filter((rec) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      rec.topicTitle.toLowerCase().includes(q) ||
      rec.studentName.toLowerCase().includes(q) ||
      rec.studentEmail.toLowerCase().includes(q) ||
      rec.finalText.toLowerCase().includes(q)
    );
  });

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            {mode === 'teacher' ? (
              <>
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Instructor Access · Read-only view of all student records</span>
              </>
            ) : (
              <span>Signed in as {user.displayName || user.email}</span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {mode === 'teacher' ? 'Teacher View · Student Learning Records' : 'My Records'}
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={mode === 'teacher' ? 'Filter by student or topic...' : 'Filter by topic...'}
            aria-label="Filter records"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
          />
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
          Loading learning records...
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <p className="text-sm text-slate-600">
            {records.length === 0
              ? mode === 'teacher'
                ? 'No student writing records have been saved yet.'
                : 'You have not saved any writing records yet.'
              : 'No records match your search filter.'}
          </p>
          {mode === 'student' && records.length === 0 && (
            <button
              type="button"
              onClick={onStartWriting}
              className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
            >
              Start a New Paragraph
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRecords.map((rec) => {
            const isOpen = expandedId === rec.id;
            return (
              <article
                key={rec.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : rec.id)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs text-slate-500 font-mono-tabular">
                      {mode === 'teacher' && (
                        <>
                          <span className="font-sans font-semibold text-slate-800">
                            {rec.studentName}
                          </span>{' '}
                          <span aria-hidden="true">·</span>{' '}
                        </>
                      )}
                      {rec.createdAt.toLocaleDateString()} <span aria-hidden="true">·</span> CEFR{' '}
                      {rec.cefrLevel} <span aria-hidden="true">·</span> Level {rec.writingLevel}{' '}
                      <span aria-hidden="true">·</span> {rec.hintsUsed} hints used
                    </p>
                    <h2 className="text-base font-semibold text-slate-900 truncate">
                      {rec.topicTitle}
                    </h2>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-6 pt-2 border-t border-slate-100 space-y-5">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <h3 className="text-xs font-semibold text-slate-700">First Draft</h3>
                        <p className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                          {rec.firstDraft}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="text-xs font-semibold text-slate-900">Final Writing</h3>
                        <p className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 leading-relaxed whitespace-pre-wrap">
                          {rec.finalText}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                        <p className="font-semibold text-slate-900">AI Coach Feedback</p>
                        <p>
                          <strong>Praise:</strong> {rec.aiPraise}
                        </p>
                        <p>
                          <strong>Fix:</strong> {rec.aiFix}
                        </p>
                        <p>
                          <strong>Question:</strong> {rec.aiQuestion}
                        </p>
                      </div>

                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                        <p className="font-semibold text-slate-900">Student Reflection</p>
                        <p>
                          <strong>Changed:</strong> {rec.reflectionChanged || '—'}
                        </p>
                        <p>
                          <strong>Learned:</strong> {rec.reflectionLearned || '—'}
                        </p>
                        <p>
                          <strong>AI Help:</strong> {rec.reflectionAiHelp || '—'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
