import test from 'node:test';
import assert from 'node:assert/strict';
import { answerStats, lineStats, worstLine, cleanScores, cleanSession } from './agree.mjs';
import { demo } from './sample.mjs';

test('pairs, matches and gaps', () => {
  assert.deepEqual(answerStats([2, 2, 4]), { pairs: 3, same: 1, gap: 4 });
  assert.equal(answerStats([3]).pairs, 0);
});
test('one marker gives no agreement figure', () => {
  assert.equal(lineStats([{ scores: { a: { l: 1 } } }], [{ id: 'a' }], { id: 'l', max: 4 }).agree, null);
});
test('sample data: evidence is the split line and round two is closer', () => {
  const line = worstLine(demo.marks, demo.answers, demo.lines);
  assert.equal(line.name, 'Use of evidence');
  const before = lineStats(demo.marks, demo.answers, line), after = lineStats(demo.marks2, demo.answers, line);
  assert.ok(after.agree > before.agree && after.gap < before.gap);
});
test('scores outside the scale are refused', () => {
  const lines = [{ id: 'l1', max: 2 }], answers = [{ id: 'a1' }];
  assert.equal(cleanScores({ a1: { l1: 3 } }, answers, lines), null);
  assert.equal(cleanScores({}, answers, lines), null);
  assert.deepEqual(cleanScores({ a1: { l1: 2 }, junk: 1 }, answers, lines), { a1: { l1: 2 } });
});
test('a session needs a title, a line and two answers', () => {
  assert.equal(cleanSession({ title: 't', lines: [], answers: [] }), null);
  assert.equal(cleanSession(demo).lines.length, 3);
});
