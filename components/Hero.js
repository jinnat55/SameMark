'use client';
import { useEffect, useState } from 'react';
import Balloons from './Balloons';
import { demo } from '../lib/sample.mjs';

// Drifts between the two sample rounds: scattered, then level.
export default function Hero() {
  const [after, setAfter] = useState(false);
  useEffect(() => { const t = setInterval(() => setAfter((a) => !a), 4500); return () => clearInterval(t); }, []);
  return (
    <section className="stage hero">
      <Balloons answers={demo.answers} marks={after ? demo.marks2 : demo.marks} lineId="l2" max={4} />
      <span className="chip">{after ? 'Sample data · after rewording' : 'Sample data · before rewording'}</span>
    </section>
  );
}
