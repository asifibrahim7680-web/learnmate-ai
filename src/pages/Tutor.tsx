import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  Copy,
  GraduationCap,
  MessageSquare,
  PanelLeft,
  Paperclip,
  Plus,
  RefreshCw,
  Sparkles,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "../lib/app-context";
import { chatHistorySeed, suggestedPrompts } from "../lib/data";
import { generateTutorReply } from "../lib/mockAI";
import { Markdown } from "../components/Markdown";

interface Msg {
  id: string;
  role: "user" | "assistant";
  content: string;
  files?: string[];
}
interface Conversation {
  id: string;
  title: string;
  when: string;
  messages: Msg[];
}

const uid = () => Math.random().toString(36).slice(2, 10);

function seedConversations(): Conversation[] {
  const seeds: [string, string][] = [
    ["c1", "Explain database normalization."],
    ["c2", "What is Machine Learning?"],
    ["c3", "Teach me Data Structures."],
    ["c4", "Explain Python from basics."],
  ];
  return chatHistorySeed.map((h, i) => ({
    ...h,
    messages: [
      { id: uid(), role: "user", content: seeds[i][1] },
      { id: uid(), role: "assistant", content: generateTutorReply(seeds[i][1]) },
    ],
  }));
}

const newConversation = (): Conversation => ({ id: uid(), title: "New chat", when: "Today", messages: [] });

export default function Tutor() {
  const { profile } = useApp();
  const [convs, setConvs] = useState<Conversation[]>(() => [newConversation(), ...seedConversations()]);
  const [activeId, setActiveId] = useState(() => convs[0].id);
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [panel, setPanel] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [stream, setStream] = useState<{ msgId: string; shown: number } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const active = useMemo(() => convs.find((c) => c.id === activeId)!, [convs, activeId]);
  const busy = thinking || stream !== null;

  const clearTimers = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  // auto scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [active.messages.length, thinking, stream?.shown]);

  // auto-grow textarea
  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 180) + "px";
  }, [input]);

  // typewriter streaming
  useEffect(() => {
    if (!stream) return;
    const msg = active.messages.find((m) => m.id === stream.msgId);
    if (!msg) return setStream(null);
    if (stream.shown >= msg.content.length) return setStream(null);
    const t = window.setTimeout(() => setStream((s) => (s ? { ...s, shown: s.shown + 14 } : s)), 16);
    return () => clearTimeout(t);
  }, [stream, active.messages]);

  const updateConv = useCallback((id: string, fn: (c: Conversation) => Conversation) => {
    setConvs((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));
  }, []);

  const reply = useCallback(
    (convId: string, prompt: string, replaceId?: string) => {
      setThinking(true);
      const t = window.setTimeout(() => {
        const content = generateTutorReply(prompt);
        const id = replaceId ?? uid();
        updateConv(convId, (c) => ({
          ...c,
          messages: replaceId
            ? c.messages.map((m) => (m.id === replaceId ? { ...m, content } : m))
            : [...c.messages, { id, role: "assistant", content }],
        }));
        setThinking(false);
        setStream({ msgId: id, shown: 0 });
      }, 700);
      timers.current.push(t);
    },
    [updateConv],
  );

  const send = (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || busy) return;
    const msg: Msg = { id: uid(), role: "user", content, files: files.map((f) => f.name) };
    updateConv(active.id, (c) => ({
      ...c,
      title: c.messages.length === 0 ? content.replace(/\.$/, "").slice(0, 38) : c.title,
      messages: [...c.messages, msg],
    }));
    setInput("");
    setFiles([]);
    reply(active.id, content);
  };

  const stop = () => {
    clearTimers();
    setThinking(false);
    setStream(null);
  };

  const regenerate = (msgId: string) => {
    if (busy) return;
    const idx = active.messages.findIndex((m) => m.id === msgId);
    const prompt = [...active.messages.slice(0, idx)].reverse().find((m) => m.role === "user")?.content ?? "";
    reply(active.id, prompt, msgId);
  };

  const copy = async (m: Msg) => {
    try {
      await navigator.clipboard.writeText(m.content);
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      /* ignore */
    }
  };

  const startNew = () => {
    stop();
    const existing = convs.find((c) => c.messages.length === 0);
    if (existing) {
      setActiveId(existing.id);
    } else {
      const c = newConversation();
      setConvs((cs) => [c, ...cs]);
      setActiveId(c.id);
    }
    setPanel(false);
  };

  const remove = (id: string) => {
    const rest = convs.filter((c) => c.id !== id);
    if (rest.length === 0) {
      const c = newConversation();
      setConvs([c]);
      setActiveId(c.id);
    } else {
      setConvs(rest);
      if (id === activeId) setActiveId(rest[0].id);
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const lastAssistantId = [...active.messages].reverse().find((m) => m.role === "assistant")?.id;

  return (
    <div className="relative flex h-full">
      {/* Conversation history */}
      <aside
        className={`absolute inset-y-0 left-0 z-10 w-72 shrink-0 flex-col border-r border-line bg-surface md:static md:flex ${
          panel ? "flex shadow-pop" : "hidden"
        }`}
      >
        <div className="p-3">
          <button type="button" onClick={startNew} className="btn-primary w-full">
            <Plus size={16} /> New chat
          </button>
        </div>
        <div className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-muted">Conversations</div>
        <ul className="scroll-thin flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
          {convs.map((c) => (
            <li key={c.id}>
              <div
                className={`group flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  c.id === activeId ? "bg-primary/10 text-primary" : "text-ink hover:bg-soft"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (c.id !== activeId) stop();
                    setActiveId(c.id);
                    setPanel(false);
                  }}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <MessageSquare size={15} className="shrink-0 opacity-70" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{c.title}</span>
                    <span className="block text-[11px] text-muted">{c.when}</span>
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${c.title}`}
                  onClick={() => remove(c.id)}
                  className="rounded p-1 text-muted opacity-0 transition-opacity hover:text-red-500 focus:opacity-100 group-hover:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </aside>
      {panel && <div className="absolute inset-0 z-[5] bg-ink/30 md:hidden" onClick={() => setPanel(false)} />}

      {/* Chat */}
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 md:hidden">
          <button type="button" onClick={() => setPanel(true)} className="btn-ghost !px-2.5" aria-label="Show conversations">
            <PanelLeft size={16} />
          </button>
          <span className="truncate text-sm font-medium">{active.title}</span>
        </div>

        <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-4 py-8">
            {active.messages.length === 0 ? (
              <div className="animate-fadeUp pt-6 text-center md:pt-14">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-pop">
                  <GraduationCap size={28} />
                </div>
                <h1 className="mx-auto mt-6 max-w-lg text-2xl font-semibold tracking-tight md:text-[28px]">
                  Hello {profile.name}! I'm your AI learning assistant. What would you like to learn today?
                </h1>
                <p className="mt-2 text-sm text-muted">Ask anything, from a quick definition to a full walkthrough.</p>
                <div className="mx-auto mt-8 grid max-w-2xl gap-2.5 sm:grid-cols-2">
                  {suggestedPrompts.map((p, i) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => send(p)}
                      className={`card flex items-center gap-3 px-4 py-3 text-left text-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-pop ${
                        i === suggestedPrompts.length - 1 ? "sm:col-span-2" : ""
                      }`}
                    >
                      <Sparkles size={16} className="shrink-0 text-primary" />
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <ul className="space-y-7">
                {active.messages.map((m) => {
                  const isStreaming = stream?.msgId === m.id;
                  const text = isStreaming ? m.content.slice(0, stream!.shown) : m.content;
                  const done = !isStreaming;
                  return (
                    <li key={m.id} className="animate-fadeUp">
                      {m.role === "user" ? (
                        <div className="flex flex-col items-end gap-1.5">
                          {m.files && m.files.length > 0 && (
                            <div className="flex flex-wrap justify-end gap-1.5">
                              {m.files.map((f) => (
                                <span key={f} className="flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 text-xs text-muted">
                                  <Paperclip size={11} /> {f}
                                </span>
                              ))}
                            </div>
                          )}
                          <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] text-white">
                            {m.content}
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-3">
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary text-white">
                            <GraduationCap size={16} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <Markdown>{text}</Markdown>
                            {done && (
                              <div className="mt-3 flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => copy(m)}
                                  className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-soft hover:text-ink"
                                >
                                  {copiedId === m.id ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                                  {copiedId === m.id ? "Copied" : "Copy"}
                                </button>
                                {m.id === lastAssistantId && (
                                  <button
                                    type="button"
                                    onClick={() => regenerate(m.id)}
                                    disabled={busy}
                                    className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-soft hover:text-ink disabled:opacity-50"
                                  >
                                    <RefreshCw size={14} /> Regenerate
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
                {thinking && (
                  <li className="flex gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary text-white">
                      <GraduationCap size={16} />
                    </div>
                    <div className="flex items-center gap-1 pt-3" aria-label="Thinking">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="h-1.5 w-1.5 animate-blink rounded-full bg-muted" style={{ animationDelay: `${i * 0.2}s` }} />
                      ))}
                    </div>
                  </li>
                )}
              </ul>
            )}
            <div ref={endRef} />
          </div>
        </div>

        {/* Composer */}
        <div className="border-t border-line bg-bg px-4 pb-4 pt-3">
          <div className="mx-auto max-w-3xl">
            {files.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {files.map((f, i) => (
                  <span key={i} className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs">
                    <Paperclip size={12} className="text-muted" />
                    <span className="max-w-[160px] truncate">{f.name}</span>
                    <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))} className="text-muted hover:text-ink">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="card flex items-end gap-2 p-2 shadow-pop transition-colors focus-within:border-primary/60">
              <input
                ref={fileRef}
                type="file"
                multiple
                hidden
                accept=".pdf,.txt,.md,.doc,.docx,.png,.jpg,.jpeg"
                onChange={(e) => {
                  if (e.target.files) setFiles((f) => [...f, ...Array.from(e.target.files!)]);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label="Attach file"
                title="Attach file"
                className="rounded-lg p-2.5 text-muted transition-colors hover:bg-soft hover:text-ink"
              >
                <Paperclip size={18} />
              </button>
              <textarea
                ref={taRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKey}
                placeholder="Ask your AI tutor anything..."
                aria-label="Message"
                className="max-h-[180px] flex-1 resize-none bg-transparent py-2.5 text-[15px] outline-none placeholder:text-muted/70"
              />
              {busy ? (
                <button type="button" onClick={stop} aria-label="Stop generating" className="rounded-lg bg-ink p-2.5 text-surface transition-transform active:scale-95">
                  <Square size={16} fill="currentColor" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => send()}
                  disabled={!input.trim()}
                  aria-label="Send message"
                  className="rounded-lg bg-primary p-2.5 text-white transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp size={18} />
                </button>
              )}
            </div>
            <p className="mt-2 text-center text-[11px] text-muted">
              LearnMate AI can make mistakes. Verify important information with your course material.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
