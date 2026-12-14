'use client';

import { useEffect, useRef, useState } from 'react';

export type ChatMessage = {
  id: number;
  body: string;
  sender_id: string;
  sender_name: string;
  created_at: string;
};

function clock(value: string) {
  const d = new Date(value);
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' }).format(d);
}

export default function ChatPanel({
  orderId,
  meId,
  initial,
  canWrite,
}: {
  orderId: string;
  meId: string;
  initial: ChatMessage[];
  canWrite: boolean;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initial);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const boxRef = useRef<HTMLDivElement | null>(null);
  const lastId = messages.length ? messages[messages.length - 1].id : 0;

  useEffect(() => {
    const el = boxRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      if (stop) return;
      try {
        const res = await fetch(`/api/orders/${orderId}/messages?after=${lastId}`, { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { messages: ChatMessage[] };
          if (data.messages?.length) {
            setMessages((prev) => {
              const seen = new Set(prev.map((m) => m.id));
              const add = data.messages.filter((m) => !seen.has(m.id));
              return add.length ? [...prev, ...add] : prev;
            });
          }
        }
      } catch {
        // offline blip: try again on the next tick
      }
      timer = setTimeout(poll, 3500);
    }
    timer = setTimeout(poll, 1500);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [orderId, lastId]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError('');
    try {
      const res = await fetch(`/api/orders/${orderId}/messages`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ body }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نبعت الرسالة دلوقتي');
      } else {
        setMessages((prev) => [...prev, data.message]);
        setText('');
      }
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <div className="chat" ref={boxRef}>
        {messages.length === 0 && (
          <p className="dim small">لسه مفيش رسايل. اسأل عن أي حاجة في الطلب من هنا.</p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`bubble${m.sender_id === meId ? ' bubble--mine' : ''}`}>
            {m.body}
            <time dateTime={m.created_at}>{clock(m.created_at)}</time>
          </div>
        ))}
      </div>
      {canWrite ? (
        <form className="composer" onSubmit={send}>
          <input
            className="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب رسالة…"
            maxLength={2000}
            aria-label="نص الرسالة"
          />
          <button className="btn" type="submit" disabled={sending || !text.trim()}>
            {sending ? '…' : 'إرسال'}
          </button>
        </form>
      ) : (
        <p className="dim small">الطلب مقفول، الشات للقراءة بس.</p>
      )}
      {error && <p className="err">{error}</p>}
    </div>
  );
}
