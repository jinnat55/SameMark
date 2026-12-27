'use client';
import { use, useCallback, useEffect, useState } from 'react';
import MarkForm from '../../../components/MarkForm';
import { api, markerId } from '../../../lib/client';

export default function Mark({ params }) {
  const { code } = use(params);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try { setRoom(await api(`/api/room?code=${code}`, null, { 'x-marker': markerId() })); setError(''); }
    catch (e) { setError(e.message); }
  }, [code]);
  const round = room?.next ? 2 : 1;
  const done = room?.done?.[round];
  useEffect(() => { load(); }, [load]);
  // Only poll while waiting, so a half-filled form is never reset.
  useEffect(() => {
    if (!done || round === 2) return;
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [done, round, load]);

  if (!room) return <div className="wrap top"><p>{error || 'Opening the session…'}</p></div>;
  const { session, next } = room;
  const lines = next ? session.lines.filter((l) => l.id === next.line).map((l) => ({ ...l, text: next.wording })) : session.lines;
  return (
    <div className="wrap top mark">
      <h1>{session.title}</h1>
      {done ? <p className="note">{round === 1 ? 'Your marks are in. Keep this page open: if a line is reworded, round 2 will appear here.' : 'Thank you. Your round 2 marks are in.'}</p> : (
        <>
          <p className="note">{next ? 'Round 2: one line has new wording. Mark it again using only the new wording.' : 'Mark on your own. Do not discuss the answers yet.'}</p>
          <MarkForm key={round} session={session} lines={lines} button="Send my marks"
            onSubmit={async (name, scores) => { await api('/api/room', { action: 'mark', code, round, id: markerId(), name, scores }); await load(); }} />
        </>
      )}
    </div>
  );
}
