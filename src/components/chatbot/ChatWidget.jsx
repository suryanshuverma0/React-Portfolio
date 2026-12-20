import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, X } from "lucide-react";

import { getChatbotPublic, sendChatMessage } from "../../services/public.chatbot.service";
import { getVisitorId } from "../../lib/visitorId";
import { lockScroll, unlockScroll } from "../../lib/scrollLock";

/*
  Floating AI assistant for the public pages. Everything about it — on/off,
  name, greeting, suggestions, side, limits — comes from admin → AI Chatbot
  via GET /chatbot/public, so nothing renders while it's switched off.
  The conversation lives in sessionStorage: it survives page navigation and
  reloads in this tab, and is gone when the tab closes.
*/

const STORE_KEY = "chatbot:session";

const newConversationId = () => `c_${crypto.randomUUID().replace(/-/g, "")}`;

const loadSession = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || "null");
    if (saved?.id && Array.isArray(saved.messages)) return saved;
  } catch {
    /* storage unavailable or corrupt — start fresh */
  }
  return { id: newConversationId(), messages: [] };
};

const saveSession = (session) => {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable — chat still works for this page */
  }
};

// Turns bare URLs in an answer into links; everything else stays text.
const URL_PATTERN = /(https?:\/\/[^\s)]+)/g;
const Linkified = ({ text }) =>
  text.split(URL_PATTERN).map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={part} target="_blank" rel="noreferrer noopener" className="underline break-all">
        {part}
      </a>
    ) : (
      <span key={i}>{part}</span>
    ),
  );

function ChatWidget() {
  const [config, setConfig] = useState(null);
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(loadSession);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    getChatbotPublic()
      .then((data) => data?.enabled && setConfig(data))
      .catch(() => {
        /* chatbot unavailable — render nothing */
      });
  }, []);

  useEffect(() => saveSession(session), [session]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [session.messages, sending, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // While the chat is open the page behind it stays put.
  useEffect(() => {
    if (!open) return undefined;
    lockScroll();
    return unlockScroll;
  }, [open]);

  if (!config) return null;

  const paused = config.paused;
  const left = config.position === "left";

  const send = async (text) => {
    const message = text.trim();
    if (!message || sending || paused) return;
    if (message.length > config.maxMessageChars) {
      setNotice(`Please keep it under ${config.maxMessageChars} characters.`);
      return;
    }

    const history = session.messages
      .filter((m) => !m.error)
      .slice(-config.historyMessages)
      .map(({ role, content }) => ({ role, content }));

    setNotice("");
    setInput("");
    setSending(true);
    setSession((s) => ({ ...s, messages: [...s.messages, { role: "user", content: message }] }));

    try {
      const data = await sendChatMessage({
        conversationId: session.id,
        visitorId: getVisitorId(),
        page: window.location.pathname.slice(0, 300),
        message,
        history,
      });
      if (data.paused) setConfig((c) => ({ ...c, paused: true }));
      setSession((s) => ({
        ...s,
        messages: [...s.messages, { role: "assistant", content: data.reply, error: Boolean(data.paused || data.failed) }],
      }));
    } catch (error) {
      const status = error?.response?.status;
      const reply =
        error?.response?.data?.message && (status === 429 || status === 400)
          ? error.response.data.message
          : "Sorry, I couldn't connect. Please try again in a moment.";
      setSession((s) => ({ ...s, messages: [...s.messages, { role: "assistant", content: reply, error: true }] }));
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setSession({ id: newConversationId(), messages: [] });
    setNotice("");
  };

  const showSuggestions = !paused && session.messages.length === 0 && config.suggestedQuestions?.length > 0;

  return (
    <div className={`fixed bottom-4 z-[60] ${left ? "left-4" : "right-4"} sm:bottom-6 ${left ? "sm:left-6" : "sm:right-6"}`}>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={config.botName}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className={`absolute bottom-16 ${left ? "left-0" : "right-0"} w-[calc(100vw-2rem)] max-w-sm h-[min(560px,calc(100dvh-7rem))] flex flex-col rounded-xl border border-border bg-background text-primary shadow-2xl overflow-hidden`}
          >
            <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-background shrink-0">
                  <Bot size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{config.botName}</p>
                  <p className="text-[11px] text-muted">{paused ? "Taking a break" : "AI assistant · answers can be wrong"}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {session.messages.length > 0 && (
                  <button type="button" onClick={reset} className="px-2 py-1 text-[11px] text-muted hover:text-primary">
                    New chat
                  </button>
                )}
                <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="p-1.5 rounded-full hover:bg-surface">
                  <X size={18} />
                </button>
              </div>
            </header>

            <div ref={listRef} data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-3" aria-live="polite">
              <div className="max-w-[85%] rounded-xl rounded-bl-md bg-surface px-3.5 py-2.5 text-sm whitespace-pre-wrap">
                {paused ? config.pausedMessage : config.greeting}
              </div>

              {showSuggestions && (
                <div className="flex flex-wrap gap-2">
                  {config.suggestedQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => send(q)}
                      className="rounded-full border border-border px-3 py-1.5 text-xs text-left hover:bg-surface transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {session.messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm whitespace-pre-wrap break-words ${
                      m.role === "user"
                        ? "rounded-br-md bg-primary text-background"
                        : `rounded-bl-md bg-surface ${m.error ? "text-muted italic" : ""}`
                    }`}
                  >
                    {m.role === "assistant" ? <Linkified text={m.content} /> : m.content}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex gap-1 rounded-xl rounded-bl-md bg-surface px-4 py-3 w-fit" aria-label="Assistant is typing">
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      className="h-1.5 w-1.5 rounded-full bg-[var(--color-muted)]"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: dot * 0.15 }}
                    />
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="border-t border-border p-3"
            >
              {notice && <p className="mb-2 text-[11px] text-red-500">{notice}</p>}
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  disabled={paused}
                  maxLength={config.maxMessageChars}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  placeholder={paused ? "Chat is paused" : "Ask a question…"}
                  aria-label="Your question"
                  className="flex-1 resize-none max-h-28 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm outline-none focus:border-primary disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || sending || paused}
                  aria-label="Send"
                  className="grid h-10 w-10 place-items-center rounded-full bg-primary text-background shrink-0 disabled:opacity-40"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Open chat assistant"}
        aria-expanded={open}
        whileTap={{ scale: 0.94 }}
        className="grid h-14 w-14 place-items-center rounded-full bg-primary text-background shadow-xl hover:opacity-90 transition"
      >
        {open ? <X size={22} /> : <Bot size={24} />}
      </motion.button>
    </div>
  );
}

export default ChatWidget;
