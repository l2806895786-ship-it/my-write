import { useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowRight, BookOpen, ShieldAlert, CheckCircle2 } from 'lucide-react';
import type { WritingLevel, WritingRecord, WritingTopic } from '../types/writing.ts';

interface HomeScreenProps {
  topics: WritingTopic[];
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  writingLevel: WritingLevel;
  onSelectLevel: (level: WritingLevel) => void;
  onStartWriting: () => void;
  user: User | null;
  onSignIn: () => void;
  recentRecords: WritingRecord[];
  onViewAllRecords: () => void;
}

const LEVEL_INFO: { level: WritingLevel; title: string; desc: string }[] = [
  {
    level: 1,
    title: 'Level 1 · Guided Writing',
    desc: 'Sentence frames and basic vocabulary support.',
  },
  {
    level: 2,
    title: 'Level 2 · Keyword Support',
    desc: 'Useful keywords, connectors, and guiding questions.',
  },
  {
    level: 3,
    title: 'Level 3 · Independent Writing',
    desc: 'Write freely without sentence frames or keyword prompts.',
  },
];

export function HomeScreen({
  topics,
  selectedTopicId,
  onSelectTopic,
  writingLevel,
  onSelectLevel,
  onStartWriting,
  user,
  onSignIn,
  recentRecords,
  onViewAllRecords,
}: HomeScreenProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const activeTopic = topics.find((t) => t.id === selectedTopicId) ?? topics[0];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-slate-500">
              CEFR A2–B1 <span aria-hidden="true">·</span> 5-Step Process Writing{' '}
              <span aria-hidden="true">·</span> 6–8 Sentences
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-[1.15]">
              Build confident English paragraphs, one step at a time.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              MyWrite guides you from planning to your final rewrite. You write the paragraph, Milo
              gives one small hint at a time, and you improve your writing yourself.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartWriting}
                className="min-h-[48px] px-6 py-3 inline-flex items-center gap-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
              >
                <span>Start Writing: {activeTopic.title}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              {!user && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="min-h-[48px] px-5 py-3 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                >
                  Log in with Google
                </button>
              )}
            </div>

            {/* Privacy Notice required on Start screen */}
            <div className="flex items-start gap-2.5 p-3.5 bg-slate-100/80 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed">
              <ShieldAlert className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong className="font-semibold text-slate-900">Privacy Notice:</strong> Please do
                not write your real name, school name, phone number, or home address in your
                paragraphs. Texts with personal information are never sent to AI.
              </p>
            </div>
          </div>
        </div>

        {/* Hero Image */}
        <div className="lg:col-span-5">
          <div className="h-full min-h-[240px] lg:min-h-[320px] rounded-2xl overflow-hidden border border-slate-200 bg-white">
            {!heroImgError ? (
              <img
                src="/src/assets/images/hero_campus_notebook_1795745685819.jpg"
                alt="Open notebook and brass pen on a quiet university library desk"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center p-8 text-center">
                <BookOpen className="w-10 h-10 text-slate-500 mb-3" aria-hidden="true" />
                <p className="font-display text-lg font-semibold text-slate-800">
                  MyWrite Campus Studio
                </p>
                <p className="text-xs text-slate-600 mt-1">Plan · Draft · AI Hint · Rewrite · Finish</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Topic & Scaffolding Level Selection */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 border-t border-slate-200">
        {/* Topics */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              1. Choose Today&apos;s Topic
            </h2>
            <span className="text-xs text-slate-500">Target: 6–8 sentences</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {topics.map((topic) => {
              const isSelected = topic.id === selectedTopicId;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => onSelectTopic(topic.id)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white border-blue-700 ring-1 ring-blue-700'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-500">
                      CEFR {topic.cefrLevel}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{topic.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{topic.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Adaptive Scaffolding Level */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              2. Support Level
            </h2>
            <span className="text-xs text-slate-500">Adjusts automatically</span>
          </div>

          <div className="space-y-2.5">
            {LEVEL_INFO.map((item) => {
              const active = writingLevel === item.level;
              return (
                <button
                  key={item.level}
                  type="button"
                  onClick={() => onSelectLevel(item.level)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-white border-blue-700 ring-1 ring-blue-700'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{item.title}</span>
                    {active && (
                      <span className="text-xs font-medium text-blue-700">Selected</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{item.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Writing History Preview */}
      <section className="pt-4 border-t border-slate-200 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Recent Writing History
          </h2>
          {user && (
            <button
              type="button"
              onClick={onViewAllRecords}
              className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
            >
              Open My Records
            </button>
          )}
        </div>

        {!user ? (
          <div className="p-5 bg-white border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-slate-600">
              Sign in with Google to save your drafts, reflections, and adaptive level progress.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Log in with Google
            </button>
          </div>
        ) : recentRecords.length === 0 ? (
          <div className="p-5 bg-white border border-slate-200 rounded-xl text-sm text-slate-600">
            You have no saved writing records yet. Complete Step 5 on any topic to save your first
            before-and-after record.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentRecords.slice(0, 3).map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={onViewAllRecords}
                className="text-left p-4 bg-white border border-slate-200 hover:border-slate-300 rounded-xl space-y-2 transition-colors cursor-pointer"
              >
                <p className="text-xs text-slate-500">
                  {rec.createdAt.toLocaleDateString()} <span aria-hidden="true">·</span> Level{' '}
                  {rec.writingLevel} <span aria-hidden="true">·</span> {rec.hintsUsed} hints
                </p>
                <h3 className="text-sm font-semibold text-slate-900">{rec.topicTitle}</h3>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {rec.finalText}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
