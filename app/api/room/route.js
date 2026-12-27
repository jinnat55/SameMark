import { cleanScores, cleanSession } from '../../../lib/agree.mjs';
import { create, read, saveMark, write, shared } from '../../../lib/rooms';
import { allow, ipOf } from '../../../lib/limit';

const bad = (error, status = 400) => Response.json({ error }, { status });
const CODE = /^[A-Z2-9]{6}$/;
const view = (room, lead) => ({
  session: room.session, next: room.next,
  count: room.marks.length, count2: room.marks2.length,
  // Marks are sent only to the person leading the session, so markers cannot copy each other.
  ...(lead ? { marks: room.marks, marks2: room.marks2 } : {}),
});

export async function GET(req) {
  const code = new URL(req.url).searchParams.get('code') || '';
  if (!CODE.test(code)) return bad('That session code is not valid.');
  try {
    const room = await read(code);
    if (!room) return bad('This session has ended or does not exist.', 404);
    const id = req.headers.get('x-marker') || '';
    return Response.json({ ...view(room, req.headers.get('x-lead') === room.lead), done: id ? { 1: room.has(1, id), 2: room.has(2, id) } : undefined });
  } catch { return bad('Session storage is not reachable.', 502); }
}

export async function POST(req) {
  if (!shared) return bad('Live sessions are not switched on for this site. Try the demo.', 503);
  let b;
  try { b = await req.json(); } catch { return bad('Bad request.'); }
  try {
    if (b.action === 'create') {
      if (!allow('create', ipOf(req), 20)) return bad('Too many new sessions. Wait a few minutes.', 429);
      const session = cleanSession(b.session);
      return session ? Response.json(await create(session)) : bad('Add the question, at least one rubric line and at least two sample answers.');
    }
    // A whole staff room can share one network address.
    if (!allow('room', ipOf(req), 300)) return bad('Too many requests.', 429);
    if (!CODE.test(b.code || '')) return bad('That session code is not valid.');
    const room = await read(b.code);
    if (!room) return bad('This session has ended or does not exist.', 404);
    const { session, next } = room;
    if (b.action === 'mark') {
      if (!/^[a-f0-9]{16,32}$/.test(b.id || '')) return bad('Bad request.');
      const round = b.round === 2 ? 2 : 1;
      if (round === 2 && !next) return bad('Round two has not started.', 409);
      if (round === 1 && next) return bad('Round one is closed. Reload to mark round two.', 409);
      const lines = round === 2 ? session.lines.filter((l) => l.id === next.line) : session.lines;
      const scores = cleanScores(b.scores, session.answers, lines);
      if (!scores) return bad('Give a mark for every line on every answer.');
      if (!room.has(round, b.id) && (round === 1 ? room.marks : room.marks2).length >= 30) return bad('This session is full.', 409);
      await saveMark(b.code, round, b.id, { name: String(b.name || '').trim().slice(0, 12) || '?', scores });
      return Response.json({ ok: true });
    }
    if (b.action === 'next') {
      if (b.lead !== room.lead) return bad('Only the person leading the session can do that.', 403);
      const wording = String(b.wording || '').trim().slice(0, 1200);
      if (next) return bad('Round two has already started.', 409);
      if (room.marks.length < 2) return bad('Round one needs at least two markers.', 409);
      if (!wording || !session.lines.some((l) => l.id === b.line)) return bad('Write the new wording first.');
      await write(b.code, 'next', { line: b.line, wording });
      return Response.json({ ok: true });
    }
    return bad('Bad request.');
  } catch { return bad('Session storage is not reachable.', 502); }
}
