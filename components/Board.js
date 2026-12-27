'use client';
import { useEffect, useState } from 'react';
import Balloons, { COLORS } from './Balloons';
import { lineStats, valuesFor, worstLine, pct, pts } from '../lib/agree.mjs';

// Used by the live board and by the demo, so both show exactly the same maths.
export default function Board({ session, marks, marks2 = [], next, onSuggest, onStart, children }) {
  const { lines, answers } = session;
  const worst = worstLine(marks, answers, lines);
  const [picked, setPicked] = useState(null);
  const [round, setRound] = useState(1);
  const [draft, setDraft] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const line = lines.find((l) => l.id === (picked || next?.line || worst?.id)) || lines[0];
  const hasTwo = next && marks2.length > 0 && line.id === next.line;
  useEffect(() => { if (marks2.length > 1) { setRound(2); setPicked(null); } }, [marks2.length > 1]);
  const shown = round === 2 && hasTwo ? marks2 : marks;
  const enough = marks.length >= 2;
  const before = next && lineStats(marks, answers, lines.find((l) => l.id === next.line));
  const after = next && marks2.length > 1 && lineStats(marks2, answers, lines.find((l) => l.id === next.line));

  const run = async (fn) => { setBusy(true); setError(''); try { await fn(); } catch (e) { setError(e.message); } setBusy(false); };

  return (
    <>
      <section className="stage">
        <Balloons answers={answers} marks={enough ? shown : []} lineId={line.id} max={line.max} />
      </section>
      <div className="wrap">
        {children}
        <p className="key">Each balloon is one marker. Height is the mark given for <b>{line.name}</b>. A pink band is the gap; a green band means everyone agreed.</p>
        {!enough ? <p className="note">Waiting for at least two markers before showing any marks.</p> : (
          <>
            <div className="tabs" role="group" aria-label="Rubric line">
              {lines.map((l) => {
                const s = lineStats(marks, answers, l);
                return (
                  <button key={l.id} aria-pressed={l.id === line.id} onClick={() => setPicked(l.id)}>
                    <span>{l.name}{worst?.id === l.id && <em>most split</em>}</span>
                    <strong>{pct(s.agree)}</strong><small>same mark · gap {pts(s.gap)} of {l.max}</small>
                  </button>
                );
              })}
            </div>
            {hasTwo && (
              <div className="rounds" role="group" aria-label="Round">
                <button aria-pressed={round === 1} onClick={() => setRound(1)}>Round 1: old wording</button>
                <button aria-pressed={round === 2} onClick={() => setRound(2)}>Round 2: new wording</button>
              </div>
            )}
            <table>
              <caption>{line.name}: marks out of {line.max}{round === 2 && hasTwo ? ' (round 2)' : ''}</caption>
              <thead><tr><th>Answer</th>{shown.map((m, i) => <th key={i}><i style={{ background: COLORS[i % COLORS.length] }} />{m.name}</th>)}</tr></thead>
              <tbody>{answers.map((a) => <tr key={a.id}><th>{a.label}</th>{shown.map((m, i) => <td key={i}>{m.scores?.[a.id]?.[line.id] ?? '–'}</td>)}</tr>)}</tbody>
            </table>
            <details><summary>Read the answers</summary>{answers.map((a) => <p key={a.id}><b>{a.label}.</b> {a.text}</p>)}</details>

            <section className="panel">
              <h2>{next ? 'New wording under test' : `Fix “${line.name}”`}</h2>
              <p className="old"><b>Current wording:</b> {(next ? lines.find((l) => l.id === next.line) : line).text}</p>
              {next ? <pre>{next.wording}</pre> : (
                <>
                  {reason && <p className="why"><b>Likely cause (AI):</b> {reason}</p>}
                  <label htmlFor="w">New wording. Edit it until you agree with every level.</label>
                  <textarea id="w" rows={7} value={draft} onChange={(e) => setDraft(e.target.value)} />
                  <div className="row">
                    <button className="ghost" disabled={busy} onClick={() => run(async () => { const s = await onSuggest(line.id); setDraft(s.wording); setReason(s.reason); setPicked(line.id); })}>{busy ? 'Reading the marks…' : 'Suggest a wording'}</button>
                    <button className="go" disabled={busy || !draft.trim()} onClick={() => run(() => onStart(line.id, draft.trim()))}>Start round 2</button>
                  </div>
                </>
              )}
              {error && <p className="error" role="alert">{error}</p>}
            </section>

            {next && (
              <section className="panel result" aria-live="polite">
                <h2>Did it help?</h2>
                {!after ? <p>Markers reopen their link and mark this one line again. {marks2.length} of {marks.length} done.</p> : (
                  <>
                    <div className="vs">
                      <div><small>Same mark, round 1</small><strong>{pct(before.agree)}</strong><span>gap {pts(before.gap)}</span></div>
                      <div className={after.gap < before.gap ? 'up' : ''}><small>Same mark, round 2</small><strong>{pct(after.agree)}</strong><span>gap {pts(after.gap)}</span></div>
                    </div>
                    <p>{after.gap < before.gap ? 'The markers are closer with the new wording.' : 'The new wording did not bring the markers closer. Try another.'} These are the same answers marked twice, so test on fresh answers before trusting it fully.</p>
                    <button className="ghost" onClick={() => navigator.clipboard?.writeText(next.wording)}>Copy the new wording</button>
                  </>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
