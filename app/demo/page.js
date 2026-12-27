'use client';
import { useState } from 'react';
import Board from '../../components/Board';
import MarkForm from '../../components/MarkForm';
import { demo } from '../../lib/sample.mjs';

export default function Demo() {
  const [mine, setMine] = useState(null);
  const [joining, setJoining] = useState(false);
  const [next, setNext] = useState(null);
  const [marks2, setMarks2] = useState([]);
  const marks = mine ? [...demo.marks, mine] : demo.marks;
  return (
    <Board
      session={demo} marks={marks} marks2={marks2} next={next}
      onSuggest={async () => demo.suggestion}
      onStart={async (line, wording) => { setNext({ line, wording }); if (line === 'l2') setMarks2(demo.marks2); }}
    >
      <h1>Demo: four sample markers</h1>
      <p className="note">Question: {demo.title}<br />Everything here is invented sample data, including the suggested wording. A real session uses your own markers and a live AI suggestion.</p>
      {!mine && !next && (joining
        ? <MarkForm session={demo} lines={demo.lines} button="Add my marks" onSubmit={async (name, scores) => { setMine({ name, scores }); setJoining(false); }} />
        : <button className="ghost" onClick={() => setJoining(true)}>Join as a fifth marker</button>)}
      {next && next.line !== 'l2' && <p className="note">The demo has sample second-round marks only for “Use of evidence”.</p>}
    </Board>
  );
}
