'use client';
import { use, useCallback, useEffect, useState } from 'react';
import QRCode from 'qrcode';
import Board from '../../../components/Board';
import { api } from '../../../lib/client';

export default function Live({ params }) {
  const { code } = use(params);
  const [room, setRoom] = useState(null);
  const [lead, setLead] = useState('');
  const [qr, setQr] = useState('');
  const [link, setLink] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let k = location.hash.slice(1);
    try { k = k || localStorage.getItem(`samemark.lead.${code}`) || ''; } catch {}
    setLead(k);
    const url = `${location.origin}/mark/${code}`;
    setLink(url);
    QRCode.toDataURL(url, { width: 220, margin: 1, color: { dark: '#14213d', light: '#ffffff' } }).then(setQr);
  }, [code]);

  const load = useCallback(async () => {
    try { setRoom(await api(`/api/room?code=${code}`, null, { 'x-lead': lead })); setError(''); }
    catch (e) { setError(e.message); }
  }, [code, lead]);

  useEffect(() => {
    if (!lead) return;
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 4000);
    return () => clearInterval(t);
  }, [lead, load]);

  if (link && !lead) return <div className="wrap top"><h1>This board is private</h1><p>Only the person who created the session can open it. To give marks, use <a href={`/mark/${code}`}>the marking page</a>.</p></div>;
  if (!room) return <div className="wrap top"><p>{error || 'Opening the session…'}</p></div>;
  if (!room.marks) return <div className="wrap top"><h1>This link cannot open the board</h1><p>Use the full link you got when you created the session.</p></div>;
  return (
    <Board
      session={room.session} marks={room.marks} marks2={room.marks2} next={room.next}
      onSuggest={(line) => api('/api/suggest', { code, lead, line })}
      onStart={async (line, wording) => { await api('/api/room', { action: 'next', code, lead, line, wording }); await load(); }}
    >
      <h1>{room.session.title}</h1>
      <div className="invite">
        {qr && <img src={qr} width="120" height="120" alt="QR code for the marking page" />}
        <div>
          <p><b>{room.next ? `${room.count2} of ${room.count} marked round 2` : `${room.count} ${room.count === 1 ? 'marker has' : 'markers have'} submitted`}</b></p>
          <p className="link">{link}</p>
          <button className="ghost" onClick={() => navigator.clipboard?.writeText(link)}>Copy marker link</button>
          <p className="fine">Keep this board’s address to yourself. It is your only way back.</p>
        </div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </Board>
  );
}
