export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const parts = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length;
}

export interface DiffToken {
  text: string;
  type: 'same' | 'added' | 'removed';
}

export function computeWordDiff(beforeText: string, afterText: string): {
  beforeTokens: DiffToken[];
  afterTokens: DiffToken[];
  changedCount: number;
} {
  const a = beforeText.trim() ? beforeText.trim().split(/\s+/) : [];
  const b = afterText.trim() ? afterText.trim().split(/\s+/) : [];

  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const beforeTokens: DiffToken[] = [];
  const afterTokens: DiffToken[] = [];
  let i = 0;
  let j = 0;
  let changedCount = 0;

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      beforeTokens.push({ text: a[i], type: 'same' });
      afterTokens.push({ text: b[j], type: 'same' });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      beforeTokens.push({ text: a[i], type: 'removed' });
      changedCount++;
      i++;
    } else {
      afterTokens.push({ text: b[j], type: 'added' });
      changedCount++;
      j++;
    }
  }

  while (i < m) {
    beforeTokens.push({ text: a[i], type: 'removed' });
    changedCount++;
    i++;
  }

  while (j < n) {
    afterTokens.push({ text: b[j], type: 'added' });
    changedCount++;
    j++;
  }

  return { beforeTokens, afterTokens, changedCount };
}
