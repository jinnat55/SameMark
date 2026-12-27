'use client';
import { useState } from 'react';

export default function MarkForm({ session, lines, onSubmit, button }) {
  const [scores, setScores] = useState({});
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const total = session.answers.length * lines.length;
  const done = session.answers.reduce((n, a) => n + lines.filter((l) => scores[a.id]?.[l.id] != null).length, 0);
  const set = (a, l, v) => setScores((s) => ({ ...s, [a]: { ...s[a], [l]: v } }));
  return (
    <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); setError(''); try { await onSubmit(name.trim() || 'Me', scores); } catch (x) { setError(x.message); setBusy(false); } }}>
      <label htmlFor="n">Your initials</label>
      <input id="n" maxLength={12} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. JB" />
      {session.answers.map((a) => (
        <fieldset key={a.id}>
          <legend>Answer {a.label}</legend>
          <p className="answer">{a.text}</p>
          {lines.map((l) => (
            <div key={l.id} className="score">
              <div><b>{l.name}</b><p>{l.text}</p></div>
              <div role="radiogroup" aria-label={`${l.name}, answer ${a.label}`}>
                {Array.from({ length: l.max + 1 }, (_, v) => (
                  <button type="button" role="radio" key={v} aria-checked={scores[a.id]?.[l.id] === v} onClick={() => set(a.id, l.id, v)}>{v}</button>
                ))}
              </div>
            </div>
          ))}
        </fieldset>
      ))}
      <button className="go wide" disabled={busy || done < total}>{done < total ? `${done} of ${total} marks given` : button}</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
