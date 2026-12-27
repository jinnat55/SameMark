'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/client';
import { demo } from '../../lib/sample.mjs';

const blank = () => ({ title: '', lines: [{ name: '', text: '', max: 4 }], answers: [{ text: '' }, { text: '' }, { text: '' }] });

export default function New() {
  const router = useRouter();
  const [s, setS] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const edit = (key, i, patch) => setS({ ...s, [key]: s[key].map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const { code, lead } = await api('/api/room', { action: 'create', session: s });
      try { localStorage.setItem(`samemark.lead.${code}`, lead); } catch {}
      router.push(`/board/${code}#${lead}`);
    } catch (x) { setError(x.message); setBusy(false); }
  };
  return (
    <div className="wrap top">
      <h1>New session</h1>
      <p className="note">Remove student names before pasting. The session is deleted after 14 days.</p>
      <button className="ghost" type="button" onClick={() => setS({ title: demo.title, lines: demo.lines.map((l) => ({ ...l })), answers: demo.answers.map((a) => ({ text: a.text })) })}>Fill with an example</button>
      <form onSubmit={submit}>
        <label htmlFor="t">The question or task</label>
        <input id="t" required maxLength={300} value={s.title} onChange={(e) => setS({ ...s, title: e.target.value })} />
        <h2>Rubric lines</h2>
        {s.lines.map((l, i) => (
          <fieldset key={i}>
            <legend>Line {i + 1}</legend>
            <label>Name<input required maxLength={60} value={l.name} onChange={(e) => edit('lines', i, { name: e.target.value })} /></label>
            <label>Wording<textarea required rows={2} maxLength={600} value={l.text} onChange={(e) => edit('lines', i, { text: e.target.value })} /></label>
            <label>Highest mark<select value={l.max} onChange={(e) => edit('lines', i, { max: Number(e.target.value) })}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
          </fieldset>
        ))}
        {s.lines.length < 6 && <button type="button" className="ghost" onClick={() => setS({ ...s, lines: [...s.lines, { name: '', text: '', max: 4 }] })}>Add a line</button>}
        <h2>Three sample answers</h2>
        {s.answers.map((a, i) => (
          <label key={i}>Answer {'ABC'[i]}{i === 2 && ' (optional)'}<textarea required={i < 2} rows={3} maxLength={2000} value={a.text} onChange={(e) => edit('answers', i, { text: e.target.value })} /></label>
        ))}
        <button className="go wide" disabled={busy}>{busy ? 'Creating…' : 'Create session'}</button>
        {error && <p className="error" role="alert">{error}</p>}
      </form>
    </div>
  );
}
