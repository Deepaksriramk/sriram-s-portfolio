/**
 * Small fuzzy matcher for the command palette: every query character must appear in order.
 * Consecutive characters, word starts and prefixes score higher. Returns null for no match.
 */
export function fuzzyScore(query: string, text: string): number | null {
  const q = query.toLowerCase().replace(/\s+/g, "");
  if (!q) return 0;
  const t = text.toLowerCase();
  let score = t.startsWith(q) ? 5 : 0;
  let from = 0;
  let prev = -2;
  for (const ch of q) {
    const i = t.indexOf(ch, from);
    if (i === -1) return null;
    score += 1;
    if (i === prev + 1) score += 3;
    if (i === 0 || /[\s\-./(]/.test(t[i - 1] ?? "")) score += 2;
    score -= Math.min(i - from, 5) * 0.1;
    prev = i;
    from = i + 1;
  }
  return score;
}

/** Items that match, best first; ties keep their original order. */
export function fuzzyFilter<T>(items: readonly T[], query: string, text: (item: T) => string): T[] {
  if (!query.trim()) return [...items];
  return items
    .map((item, index) => ({ item, index, score: fuzzyScore(query, text(item)) }))
    .filter((r): r is { item: T; index: number; score: number } => r.score !== null)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((r) => r.item);
}
