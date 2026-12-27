import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import { BotActionLink, CHATBOT_QUICK_REPLIES } from '../data/platformData';
import { useRouter } from '../context/RouterContext';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  action?: BotActionLink;
  isError?: boolean;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  sender: 'bot',
  text: 'Merhaba! Ben İyilik Ağı Asistanı. Cihaz ve para bağışı, kargo süreci, takip kodları, dijital dekont veya merak ettiğiniz her konuda bana serbestçe soru sorabilirsiniz.',
};

export function ChatbotWidget() {
  const { navigate } = useRouter();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const idCounterRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    const rafId = window.requestAnimationFrame(() => {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [messages, isLoading, open]);

  useEffect(() => {
    if (open) {
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [open]);

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput('');
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${++idCounterRef.current}`,
      sender: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome' && !m.isError)
        .map((m) => ({
          role: m.sender === 'user' ? ('user' as const) : ('model' as const),
          text: m.text,
        }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        action?: BotActionLink;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Asistandan yanıt alınamadı. Lütfen tekrar deneyin.');
      }

      const botMsg: ChatMessage = {
        id: `b-${++idCounterRef.current}`,
        sender: 'bot',
        text: data.reply,
        action: data.action,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Bağlantı sırasında bir hata oluştu. Lütfen tekrar deneyin.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${++idCounterRef.current}`,
          sender: 'bot',
          text: message,
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 no-print sm:bottom-6 sm:right-6">
      {open && (
        <section
          data-hc="surface"
          aria-label="İyilik Ağı Asistanı sohbet penceresi"
          className="mb-3 flex h-[min(560px,calc(100vh-6rem))] w-[min(385px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          {/* Header */}
          <div data-hc="primary" className="flex shrink-0 items-center justify-between bg-[#0052CC] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold leading-tight">
                  İyilik Ağı Asistanı
                </h2>
                <p className="text-[11px] text-blue-100">
                  Yapay zeka destekli rehber
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 transition-colors hover:bg-white/15 hover:text-white"
                  aria-label="Sohbeti temizle"
                  title="Sohbeti temizle"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 transition-colors hover:bg-white/15 hover:text-white"
                aria-label="Sohbeti kapat"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* Scrollable Message List */}
          <div data-hc="light-area" className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  data-hc={msg.sender === 'user' ? 'primary' : msg.isError ? 'error' : 'surface'}
                  className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'rounded-br-sm bg-[#0052CC] text-white'
                      : msg.isError
                        ? 'rounded-bl-sm border border-red-200 bg-red-50 text-red-800'
                        : 'rounded-bl-sm border border-slate-200 bg-white text-[#18181B]'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.action && (
                  <button
                    type="button"
                    data-hc="link"
                    onClick={() => {
                      navigate(msg.action!.to);
                      setOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0052CC] transition-colors hover:text-[#0043A8]"
                  >
                    {msg.action.label}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start" role="status" aria-live="polite">
                <div data-hc="surface" className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] text-[#475569]">
                  <span>Yazıyor</span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0052CC] [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0052CC] [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0052CC]" />
                  </span>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} aria-hidden="true" />
          </div>

          {/* Persistent Quick Replies Strip (calls live Gemini API) */}
          <div className="shrink-0 border-t border-slate-200 bg-white px-3 pb-2 pt-2.5">
            <p className="mb-1.5 text-[11px] font-medium text-[#475569]">Hızlı sorular</p>
            <div className="flex flex-wrap gap-1.5">
              {CHATBOT_QUICK_REPLIES.map((qr) => (
                <button
                  key={qr.id}
                  type="button"
                  data-hc="secondary"
                  disabled={isLoading}
                  onClick={() => void sendMessage(qr.query)}
                  className="rounded-lg border border-blue-200 bg-[#F8FAFC] px-2.5 py-1 text-[11.5px] font-medium text-[#0052CC] transition-colors hover:bg-[#0052CC] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {qr.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex shrink-0 items-center gap-2 border-t border-slate-100 bg-white p-3"
          >
            <label htmlFor="chatbot-input" className="sr-only">
              Sorunuzu yazın
            </label>
            <input
              ref={inputRef}
              id="chatbot-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder="Sorunuzu yazın..."
              autoComplete="off"
              className="min-h-[40px] flex-1 rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 text-sm text-[#18181B] placeholder:text-slate-400 focus:border-[#0052CC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 disabled:opacity-60"
            />
            <button
              type="submit"
              data-hc="primary"
              disabled={!input.trim() || isLoading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0052CC] text-white transition-colors hover:bg-[#0043A8] disabled:opacity-40"
              aria-label="Mesaj gönder"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        data-hc="primary"
        onClick={() => setOpen((v) => !v)}
        className="ml-auto flex h-13 items-center gap-2 rounded-full bg-[#0052CC] px-4.5 text-sm font-semibold text-white shadow-lg transition-all duration-150 hover:bg-[#0043A8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2"
        aria-expanded={open}
        aria-label={open ? 'Asistanı kapat' : 'İyilik Ağı Asistanını aç'}
      >
        {open ? (
          <>
            <X className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">Kapat</span>
          </>
        ) : (
          <>
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>Asistan</span>
          </>
        )}
      </button>
    </div>
  );
}
