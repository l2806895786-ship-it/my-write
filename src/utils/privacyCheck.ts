import type { PrivacyCheckResult, PrivacyIssue } from '../types/writing.ts';

const PRIVACY_WARNING_MESSAGE =
  'Please do not share your real name, school, phone number, or address. Remove personal information before continuing.';

const COMMON_NON_NAME_WORDS = new Set([
  'a', 'an', 'the', 'very', 'so', 'really', 'happy', 'sad', 'tired', 'excited',
  'busy', 'ready', 'korean', 'university', 'freshman', 'sophomore', 'junior',
  'senior', 'student', 'major', 'studying', 'learning', 'good', 'fine', 'okay',
  'ok', 'interested', 'nervous', 'proud', 'sure', 'glad', 'hungry', 'sleepy',
  'here', 'there', 'home', 'campus', 'English', 'Korean', 'Chinese', 'Asian',
]);

export function checkTextForPrivacy(text: string): PrivacyCheckResult {
  const issues: PrivacyIssue[] = [];
  const trimmed = text.trim();
  if (!trimmed) {
    return { hasPii: false, issues: [], message: '' };
  }

  // 1. Phone numbers (Korean mobile/landline and international formats)
  const phoneRegex = /\b(?:\+?82[-\s.]?)?01[016789][-\s.]?\d{3,4}[-\s.]?\d{4}\b|\b0\d{1,2}[-\s.]\d{3,4}[-\s.]\d{4}\b|\b\d{3}[-.\s]\d{3,4}[-.\s]\d{4}\b/g;
  for (const match of trimmed.matchAll(phoneRegex)) {
    issues.push({ category: 'phone', matchedText: match[0] });
  }

  // 2. Email addresses
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  for (const match of trimmed.matchAll(emailRegex)) {
    issues.push({ category: 'email', matchedText: match[0] });
  }

  // 3. Real name introductions ("My name is ...", "I am Kim Minjun", "Call me ...")
  const nameIntroRegex = /\b(?:my name is|call me)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}|[가-힣]{2,4})/gi;
  for (const match of trimmed.matchAll(nameIntroRegex)) {
    const candidate = match[1]?.trim();
    if (candidate && !COMMON_NON_NAME_WORDS.has(candidate.toLowerCase())) {
      issues.push({ category: 'name', matchedText: match[0] });
    }
  }

  const iAmTwoPartNameRegex = /\b(?:I am|I'm)\s+([A-Z][a-z]{1,15}\s+[A-Z][a-z]{1,15})\b/g;
  for (const match of trimmed.matchAll(iAmTwoPartNameRegex)) {
    const candidate = match[1]?.trim();
    if (candidate) {
      const words = candidate.split(/\s+/);
      const allNonNames = words.every((w) => COMMON_NON_NAME_WORDS.has(w.toLowerCase()));
      if (!allNonNames) {
        issues.push({ category: 'name', matchedText: match[0] });
      }
    }
  }

  // 4. Specific school / university names (allows generic "my university" / "at university")
  const specificSchoolRegex = /\b([A-Z][a-zA-Z]{1,20}(?:\s+[A-Z][a-zA-Z]{1,20}){0,3})\s+(?:University|College|Middle School|High School|Elementary School|Univ\.)\b/g;
  for (const match of trimmed.matchAll(specificSchoolRegex)) {
    const prefix = (match[1] ?? '').trim().toLowerCase();
    if (
      prefix !== 'my' &&
      prefix !== 'our' &&
      prefix !== 'the' &&
      prefix !== 'this' &&
      prefix !== 'a' &&
      prefix !== 'at'
    ) {
      issues.push({ category: 'school', matchedText: match[0] });
    }
  }

  const knownKoreanUnivRegex = /\b(?:SNU|KAIST|POSTECH|SKKU|Yonsei|Ewha|Hanyang|Sogang|Kyung\s?Hee|Sungkyunkwan|Konkuk|Chung-Ang|Dongguk|Hongik|Hankuk)\b/gi;
  for (const match of trimmed.matchAll(knownKoreanUnivRegex)) {
    issues.push({ category: 'school', matchedText: match[0] });
  }

  const koreanSchoolRegex = /[가-힣]{2,12}(?:대학교|고등학교|중학교|초등학교)/g;
  for (const match of trimmed.matchAll(koreanSchoolRegex)) {
    issues.push({ category: 'school', matchedText: match[0] });
  }

  // 5. Home / street addresses
  const streetAddressRegex = /\b\d{1,5}\s+[A-Za-z0-9-]+\s+(?:Street|St\.?|Road|Rd\.?|Avenue|Ave\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Lane|Ln\.?|daero|ro|gil)\b/gi;
  for (const match of trimmed.matchAll(streetAddressRegex)) {
    issues.push({ category: 'address', matchedText: match[0] });
  }

  const koreanDistrictAddressRegex = /\b[A-Za-z]+-(?:gu|dong|si|gun|ro|gil)\b(?:\s+\d+(?:-\d+)?)?/gi;
  for (const match of trimmed.matchAll(koreanDistrictAddressRegex)) {
    issues.push({ category: 'address', matchedText: match[0] });
  }

  const koreanTextAddressRegex = /[가-힣0-9-]+(?:시|구|동|로|길)\s+\d+(?:-\d+)?/g;
  for (const match of trimmed.matchAll(koreanTextAddressRegex)) {
    issues.push({ category: 'address', matchedText: match[0] });
  }

  // Deduplicate matched terms
  const uniqueIssues: PrivacyIssue[] = [];
  const seen = new Set<string>();
  for (const item of issues) {
    const key = `${item.category}:${item.matchedText.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueIssues.push(item);
    }
  }

  return {
    hasPii: uniqueIssues.length > 0,
    issues: uniqueIssues,
    message: uniqueIssues.length > 0 ? PRIVACY_WARNING_MESSAGE : '',
  };
}
