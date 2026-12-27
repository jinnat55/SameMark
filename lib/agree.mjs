// All agreement numbers come from this file. The AI never scores or counts anything.
export function answerStats(values) {
  let pairs = 0, same = 0, gap = 0;
  for (let i = 0; i < values.length; i++)
    for (let j = i + 1; j < values.length; j++) {
      pairs++;
      if (values[i] === values[j]) same++;
      gap += Math.abs(values[i] - values[j]);
    }
  return { pairs, same, gap };
}
export const valuesFor = (marks, answerId, lineId) =>
  marks.map((m) => m.scores?.[answerId]?.[lineId]).filter((v) => Number.isInteger(v));

export function lineStats(marks, answers, line) {
  let pairs = 0, same = 0, gap = 0;
  for (const a of answers) {
    const s = answerStats(valuesFor(marks, a.id, line.id));
    pairs += s.pairs; same += s.same; gap += s.gap;
  }
  if (!pairs) return { pairs: 0, agree: null, gap: null, split: null };
  return { pairs, agree: same / pairs, gap: gap / pairs, split: gap / pairs / line.max };
}
// The line with the widest gap relative to its own scale; ties go to the lower exact agreement.
export function worstLine(marks, answers, lines) {
  const all = lines.map((l) => ({ line: l, ...lineStats(marks, answers, l) })).filter((s) => s.pairs && s.split > 0);
  all.sort((a, b) => b.split - a.split || a.agree - b.agree);
  return all[0]?.line || null;
}
export const pct = (x) => (x == null ? '–' : `${Math.round(x * 100)}%`);
export const pts = (x) => (x == null ? '–' : x.toFixed(1));

// Keeps only whole scores inside each line's scale, for the answers and lines that exist.
export function cleanScores(raw, answers, lines) {
  const out = {};
  for (const a of answers) {
    out[a.id] = {};
    for (const l of lines) {
      const v = raw?.[a.id]?.[l.id];
      if (!Number.isInteger(v) || v < 0 || v > l.max) return null;
      out[a.id][l.id] = v;
    }
  }
  return out;
}
export function cleanSession(b) {
  const str = (x, n) => String(x ?? '').trim().slice(0, n);
  const lines = (Array.isArray(b?.lines) ? b.lines : []).slice(0, 6)
    .map((l) => ({ name: str(l.name, 60), text: str(l.text, 600), max: Math.round(Number(l.max)) }))
    .filter((l) => l.name && l.text && l.max >= 1 && l.max <= 6)
    .map((l, i) => ({ id: `l${i + 1}`, ...l }));
  const answers = (Array.isArray(b?.answers) ? b.answers : []).slice(0, 3)
    .map((a) => str(a.text, 2000)).filter(Boolean)
    .map((text, i) => ({ id: `a${i + 1}`, label: 'ABC'[i], text }));
  const title = str(b?.title, 300);
  return title && lines.length && answers.length >= 2 ? { title, lines, answers } : null;
}
