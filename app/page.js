import Link from 'next/link';
import Hero from '../components/Hero';

export default function Home() {
  return (
    <>
      <Hero />
      <div className="wrap">
        <h1>Same answer. Same mark?</h1>
        <p className="lead">Before your team marks a whole batch, mark three answers separately. SameMark shows which rubric line splits you, helps you reword it, then measures again.</p>
        <div className="row">
          <Link className="btn go" href="/demo">Try the demo: no sign-up</Link>
          <Link className="btn ghost" href="/new">Start a real session</Link>
        </div>
        <ol className="steps">
          <li><b>Mark alone</b>Each marker scores on their own phone. No one sees anyone else.</li>
          <li><b>See the split</b>The line with the widest gap stands out. Plain code does the counting.</li>
          <li><b>Reword and retest</b>AI drafts clearer levels. You edit them, mark again and compare.</li>
        </ol>
        <section id="plans">
          <h2>Plans (proposed, not yet on sale)</h2>
          <div className="plans">
            <div><h3>Free</h3><p><b>$0</b></p><p>Live sessions, up to 30 markers, data removed after 14 days.</p></div>
            <div><h3>Team</h3><p><b>$12</b> / month</p><p>Saved rubrics, history of agreement over time, export.</p></div>
            <div><h3>School or centre</h3><p><b>Annual licence</b></p><p>Department dashboard, exam-board rubric sets, single sign-on.</p></div>
          </div>
        </section>
        <p className="fine">SameMark does not mark students. It checks whether your markers read the rubric the same way. Remove student names from sample answers before you paste them.</p>
      </div>
    </>
  );
}
