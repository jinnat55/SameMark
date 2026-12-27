import '@fontsource-variable/fraunces';
import '@fontsource-variable/figtree';
import './globals.css';
import Link from 'next/link';

export const metadata = { title: 'SameMark', description: 'Test your rubric before you mark. See which line splits your markers, fix it, and measure again.' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/" className="brand"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 9h18M3 15h18" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>SameMark</Link>
          <nav><Link href="/demo">Demo</Link><Link href="/new">New session</Link><Link href="/#plans">Plans</Link></nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
