import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { checkTextForPrivacy } from '../src/utils/privacyCheck.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

const MILO_SYSTEM_INSTRUCTION = `You are Milo, a friendly English writing coach for Korean university students (CEFR A2-B1).
Follow these strict coaching rules:
1. Do NOT rewrite the student's sentences or provide corrected answers. Never show a complete corrected version of any sentence from the student's text.
2. Give one specific praise, one important writing point to improve, and one guiding question.
3. Use simple, warm, encouraging English (CEFR A2-B1). Keep each sentence under 15 words.
4. Priority order for choosing the single point to fix: Meaning -> Organization -> Grammar -> Vocabulary -> Spelling. Never give more than one correction point at a time.
5. Never use the words "wrong", "bad", "mistake", or "you are poor at English", and never give numeric scores or grades.
6. Hint ladder rules:
   - hint1: Point out which sentence or phrase needs attention without explaining the grammar rule.
   - hint2: Explain the problem through a simple guiding question.
   - hint3: Show a similar grammar or connector pattern using a DIFFERENT example sentence (not about the student's exact sentence).
7. If you are unsure about a rule, say: "I'm not completely sure. Please check your dictionary or textbook."
8. End the "question" field with one clear guiding question.`;

export interface ServiceResult {
  status: number;
  body: Record<string, unknown>;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeCoachLanguage(text: string): string {
  return text
    .replace(/\b(wrong|bad)\b/gi, 'unclear')
    .replace(/\byou are poor at english\b/gi, 'you are still practicing English')
    .trim();
}

export async function handleFeedbackRequest(body: Record<string, unknown>): Promise<ServiceResult> {
  try {
    const draft = typeof body.draft === 'string' ? body.draft.trim() : '';
    const topicTitle = typeof body.topicTitle === 'string' ? body.topicTitle.trim() : 'University Life';
    const cefrLevel = typeof body.cefrLevel === 'string' ? body.cefrLevel.trim() : 'A2-B1';
    const writingLevel = typeof body.writingLevel === 'number' ? body.writingLevel : 2;
    const planNotes = typeof body.planNotes === 'string' ? body.planNotes.trim() : '';

    if (!draft || draft.length > 5000) {
      return {
        status: 400,
        body: { error: 'Please write a short draft (up to 5,000 characters) first.' },
      };
    }

    const privacyResult = checkTextForPrivacy(`${draft}\n${planNotes}`);
    if (privacyResult.hasPii) {
      return {
        status: 400,
        body: {
          piiDetected: true,
          issues: privacyResult.issues,
          message: privacyResult.message,
        },
      };
    }

    const ai = getAiClient();
    if (!ai) {
      return {
        status: 503,
        body: {
          error: 'AI coach is temporarily unavailable. Using prepared guidance instead.',
        },
      };
    }

    const prompt = `Topic: ${topicTitle}
Target CEFR Level: ${cefrLevel}
Student Scaffolding Level: Level ${writingLevel} (1 = Guided frames, 2 = Keyword support, 3 = Independent)
Student Draft:
"""
${draft}
"""

Analyze the draft and return JSON with:
- targetExcerpt: An exact substring copied verbatim from the Student Draft (one sentence or short phrase) where the single most important improvement is needed. If the draft has no major errors, pick the sentence that could be expanded best with a detail or connector.
- issueCategory: One of "Meaning", "Organization", "Grammar", "Vocabulary", or "Spelling".
- praise: One specific praise sentence (under 15 words).
- fix: One short sentence directing attention to the target sentence/idea without giving the answer (under 15 words).
- question: One guiding question helping the student fix it themselves (under 15 words, ends with ?).
- hint1: Gentle pointer telling where to look in the draft (under 15 words).
- hint2: Simple guiding question explaining why that part needs attention (under 15 words).
- hint3: A different example sentence demonstrating the same pattern (never rewrite the student's sentence).`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: MILO_SYSTEM_INSTRUCTION,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            targetExcerpt: { type: Type.STRING },
            issueCategory: { type: Type.STRING },
            praise: { type: Type.STRING },
            fix: { type: Type.STRING },
            question: { type: Type.STRING },
            hint1: { type: Type.STRING },
            hint2: { type: Type.STRING },
            hint3: { type: Type.STRING },
          },
          required: [
            'targetExcerpt',
            'issueCategory',
            'praise',
            'fix',
            'question',
            'hint1',
            'hint2',
            'hint3',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    const parsed = JSON.parse(rawText) as Record<string, string>;

    const validCategories = ['Meaning', 'Organization', 'Grammar', 'Vocabulary', 'Spelling'];
    const category = validCategories.includes(parsed.issueCategory) ? parsed.issueCategory : 'Grammar';

    return {
      status: 200,
      body: {
        targetExcerpt:
          typeof parsed.targetExcerpt === 'string' && draft.includes(parsed.targetExcerpt)
            ? parsed.targetExcerpt
            : draft.split(/[.!?]/)[0]?.trim() || '',
        issueCategory: category,
        praise: sanitizeCoachLanguage(parsed.praise || 'You shared clear ideas on this topic.'),
        fix: sanitizeCoachLanguage(parsed.fix || 'Look closely at the highlighted sentence.'),
        question: sanitizeCoachLanguage(parsed.question || 'How can you make this sentence clearer?'),
        hint1: sanitizeCoachLanguage(parsed.hint1 || 'Check the highlighted part of your paragraph.'),
        hint2: sanitizeCoachLanguage(parsed.hint2 || 'What word or form fits the meaning here?'),
        hint3: sanitizeCoachLanguage(
          parsed.hint3 || 'Look at this different example: "I go to work every morning."'
        ),
        source: 'ai',
      },
    };
  } catch (error) {
    console.error('Coach feedback error:', error);
    return {
      status: 502,
      body: {
        error: 'Milo could not connect right now. Showing prepared coaching guidance.',
      },
    };
  }
}

export async function handleCheckRewriteRequest(
  body: Record<string, unknown>
): Promise<ServiceResult> {
  try {
    const firstDraft = typeof body.firstDraft === 'string' ? body.firstDraft.trim() : '';
    const rewrittenText = typeof body.rewrittenText === 'string' ? body.rewrittenText.trim() : '';
    const aiFix = typeof body.aiFix === 'string' ? body.aiFix.trim() : '';
    const aiQuestion = typeof body.aiQuestion === 'string' ? body.aiQuestion.trim() : '';
    const targetExcerpt = typeof body.targetExcerpt === 'string' ? body.targetExcerpt.trim() : '';

    if (!rewrittenText || rewrittenText.length > 5000) {
      return {
        status: 400,
        body: { error: 'Please write your revised paragraph first.' },
      };
    }

    const privacyResult = checkTextForPrivacy(rewrittenText);
    if (privacyResult.hasPii) {
      return {
        status: 400,
        body: {
          piiDetected: true,
          issues: privacyResult.issues,
          message: privacyResult.message,
        },
      };
    }

    const ai = getAiClient();
    if (!ai) {
      return {
        status: 503,
        body: { error: 'AI check is temporarily unavailable.' },
      };
    }

    const prompt = `Original Draft:
"""
${firstDraft}
"""

Previous Highlighted Excerpt: "${targetExcerpt}"
Previous Fix Prompt: "${aiFix}"
Previous Guiding Question: "${aiQuestion}"

Student's Rewrite:
"""
${rewrittenText}
"""

Check whether the student resolved the main point from the Previous Guiding Question.
Return JSON:
- fixed: boolean (true if the student improved or resolved the targeted issue, false if the exact same issue remains unaddressed)
- praise: short encouraging sentence under 15 words (never show a score or corrected sentence)
- guidance: if fixed is false, one short guiding question under 15 words (never reveal the corrected sentence). If fixed is true, a short warm encouragement under 15 words.
- newTargetExcerpt: if fixed is false, the exact substring in Student's Rewrite that still needs attention.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: MILO_SYSTEM_INSTRUCTION,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fixed: { type: Type.BOOLEAN },
            praise: { type: Type.STRING },
            guidance: { type: Type.STRING },
            newTargetExcerpt: { type: Type.STRING },
          },
          required: ['fixed', 'praise', 'guidance'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    const parsed = JSON.parse(rawText) as {
      fixed?: boolean;
      praise?: string;
      guidance?: string;
      newTargetExcerpt?: string;
    };

    return {
      status: 200,
      body: {
        fixed: Boolean(parsed.fixed),
        praise: sanitizeCoachLanguage(parsed.praise || 'Nice effort revising your paragraph!'),
        guidance: sanitizeCoachLanguage(
          parsed.guidance ||
            (parsed.fixed
              ? 'You fixed the main point cleanly. Move to Step 5 to reflect!'
              : 'Take one more look at the highlighted part and try adjusting it.')
        ),
        newTargetExcerpt:
          typeof parsed.newTargetExcerpt === 'string' &&
          rewrittenText.includes(parsed.newTargetExcerpt)
            ? parsed.newTargetExcerpt
            : targetExcerpt,
        source: 'ai',
      },
    };
  } catch (error) {
    console.error('Check rewrite error:', error);
    return {
      status: 502,
      body: {
        error: 'Milo could not verify right now. You can continue to Step 5 anytime.',
      },
    };
  }
}

export async function handleTranslateRequest(body: Record<string, unknown>): Promise<ServiceResult> {
  try {
    const targetLang = body.targetLang === 'zh' ? 'zh' : 'ko';
    const praise = typeof body.praise === 'string' ? body.praise.slice(0, 500) : '';
    const fix = typeof body.fix === 'string' ? body.fix.slice(0, 500) : '';
    const question = typeof body.question === 'string' ? body.question.slice(0, 500) : '';
    const activeHint = typeof body.activeHint === 'string' ? body.activeHint.slice(0, 500) : '';

    const ai = getAiClient();
    if (!ai) {
      return {
        status: 503,
        body: { error: 'Translation helper is unavailable right now.' },
      };
    }

    const languageLabel = targetLang === 'ko' ? 'Korean (한국어)' : 'Simplified Chinese (简体中文)';

    const prompt = `Translate and gently explain these four English writing coach messages into clear, natural ${languageLabel} for a university student learning English.
IMPORTANT: Keep the same rule—do NOT reveal a corrected English sentence if one is not already in the message. Keep each explanation concise.

Praise: "${praise}"
Fix: "${fix}"
Question: "${question}"
Active Hint: "${activeHint}"`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            praise: { type: Type.STRING },
            fix: { type: Type.STRING },
            question: { type: Type.STRING },
            activeHint: { type: Type.STRING },
          },
          required: ['praise', 'fix', 'question', 'activeHint'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    const parsed = JSON.parse(rawText) as Record<string, string>;

    return {
      status: 200,
      body: {
        language: targetLang,
        praise: parsed.praise || praise,
        fix: parsed.fix || fix,
        question: parsed.question || question,
        activeHint: parsed.activeHint || activeHint,
        source: 'ai',
      },
    };
  } catch (error) {
    console.error('Translation helper error:', error);
    return {
      status: 502,
      body: { error: 'Could not load translation right now.' },
    };
  }
}
