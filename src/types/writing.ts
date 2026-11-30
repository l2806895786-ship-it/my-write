export type WritingLevel = 1 | 2 | 3;

export type CefrLevel = 'A2' | 'A2-B1' | 'B1';

export type WritingStep = 1 | 2 | 3 | 4 | 5;

export type IssueCategory = 'Meaning' | 'Organization' | 'Grammar' | 'Vocabulary' | 'Spelling';

export interface WritingTopic {
  id: string;
  title: string;
  subtitle: string;
  cefrLevel: CefrLevel;
  description: string;
  guidingQuestions: [string, string, string];
  level1Frames: string[];
  level1Vocab: string[];
  level2Keywords: string[];
  level2Connectors: string[];
  sampleParagraph: string;
  fallbackFeedback: Omit<CoachFeedback, 'source'>;
}

export interface CoachFeedback {
  targetExcerpt: string;
  issueCategory: IssueCategory;
  praise: string;
  fix: string;
  question: string;
  hint1: string;
  hint2: string;
  hint3: string;
  source: 'ai' | 'fallback';
}

export interface RewriteCheckResult {
  fixed: boolean;
  praise: string;
  guidance: string;
  newTargetExcerpt?: string;
  source: 'ai' | 'fallback';
}

export interface TranslatedFeedback {
  language: 'ko' | 'zh';
  praise: string;
  fix: string;
  question: string;
  activeHint: string;
  source: 'ai' | 'fallback';
}

export interface PrivacyIssue {
  category: 'name' | 'school' | 'phone' | 'email' | 'address';
  matchedText: string;
}

export interface PrivacyCheckResult {
  hasPii: boolean;
  issues: PrivacyIssue[];
  message: string;
}

export interface StudentProfile {
  uid: string;
  currentLevel: WritingLevel;
  completedCount: number;
}

export interface WritingRecord {
  id: string;
  studentUid: string;
  studentName: string;
  studentEmail: string;
  topicId: string;
  topicTitle: string;
  cefrLevel: CefrLevel;
  writingLevel: WritingLevel;
  nextRecommendedLevel: WritingLevel;
  planNotes: string;
  selectedKeywords: string[];
  firstDraft: string;
  finalText: string;
  aiPraise: string;
  aiFix: string;
  aiQuestion: string;
  aiTargetExcerpt: string;
  hintsUsed: number;
  hintLevelReached: number;
  reflectionChanged: string;
  reflectionLearned: string;
  reflectionAiHelp: string;
  createdAt: Date;
}
