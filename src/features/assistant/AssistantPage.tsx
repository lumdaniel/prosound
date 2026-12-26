import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bot,
  ClipboardCopy,
  HardDrive,
  Link2,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Settings,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
  User,
} from 'lucide-react';
import {
  Badge,
  Button,
  Page,
  PageHeader,
  Panel,
  Select,
  Textarea,
  Toggle,
  useConfirm,
  useToast,
} from '@/components/ui';
import { buildProjectContextSummary } from '@/lib/ai/contextBuilder';
import { ASSISTANT_CAPABILITIES, type AssistantCapabilityId } from '@/lib/ai/knowledgeBase';
import { askAssistant } from '@/lib/ai/providers';
import { useChats, useConsoleConfigs, useEvents, useInputLists, useSettings } from '@/lib/hooks';
import { repo } from '@/lib/repo';
import type { AIProvider, ChatMessage, ChatThread } from '@/lib/types';
import { cn, errorMessage, timeAgo, uid } from '@/lib/utils';
import { MarkdownView } from './MarkdownView';

function newThread(title = 'New Sound Engineering Chat'): ChatThread {
  const now = Date.now();
  return { id: uid('chat'), title, messages: [], createdAt: now, updatedAt: now };
}

export default function AssistantPage() {
  const { settings, update } = useSettings();
  const threads = useChats();
  const events = useEvents();
  const configs = useConsoleConfigs();
  const inputLists = useInputLists();
  const toast = useToast();
  const confirm = useConfirm();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [capTab, setCapTab] = useState<AssistantCapabilityId>('m32');
  const [followUps, setFollowUps] = useState<string[]>([]);

  // Optional project context attachment
  const [attachContext, setAttachContext] = useState(false);
  const [ctxEventId, setCtxEventId] = useState('');
  const [ctxConfigId, setCtxConfigId] = useState('');
  const [ctxListId, setCtxListId] = useState('');

  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!threads) return;
    if (!selectedId && threads.length > 0) setSelectedId(threads[0].id);
  }, [threads, selectedId]);

  const activeThread = useMemo(
    () => threads?.find((t) => t.id === selectedId) ?? null,
    [threads, selectedId],
  );

  const projectContext = useMemo(() => {
    if (!attachContext) return '';
    return buildProjectContextSummary({
      event: events?.find((e) => e.id === ctxEventId) ?? events?.[0] ?? null,
      consoleConfig: configs?.find((c) => c.id === ctxConfigId) ?? configs?.[0] ?? null,
      inputList: inputLists?.find((l) => l.id === ctxListId) ?? inputLists?.[0] ?? null,
    });
  }, [attachContext, events, configs, inputLists, ctxEventId, ctxConfigId, ctxListId]);

  const sendQuestion = async (promptText: string, forceProvider?: AIProvider) => {
    const clean = promptText.trim().slice(0, 4000);
    if (!clean || busy) return;

    let thread = activeThread;
    if (!thread) {
      thread = newThread(clean.slice(0, 56));
    } else if (thread.messages.length === 0) {
      thread = { ...thread, title: clean.slice(0, 56) };
    }

    const userMsg: ChatMessage = {
      id: uid('msg'),
      role: 'user',
      content: clean,
      createdAt: Date.now(),
    };

    const withUser: ChatThread = {
      ...thread,
      messages: [...thread.messages, userMsg],
    };
    await repo.chats.save(withUser);
    setSelectedId(withUser.id);
    setInput('');
    setBusy(true);

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const res = await askAssistant({
        messages: withUser.messages,
        settings,
        projectContext: projectContext || undefined,
        forceProvider,
        signal: ctrl.signal,
      });

      const botMsg: ChatMessage = {
        id: uid('msg'),
        role: 'assistant',
        content: res.content,
        createdAt: Date.now(),
        provider: res.provider,
      };
      await repo.chats.save({ ...withUser, messages: [...withUser.messages, botMsg] });
      setFollowUps(res.followUps ?? []);
    } catch (e) {
      if (ctrl.signal.aborted) return;
      const errMsg: ChatMessage = {
        id: uid('msg'),
        role: 'assistant',
        content: errorMessage(e),
        createdAt: Date.now(),
        provider: forceProvider ?? settings.aiProvider,
        error: true,
      };
      await repo.chats.save({ ...withUser, messages: [...withUser.messages, errMsg] });
    } finally {
      setBusy(false);
      abortRef.current = null;
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  const retryLastOffline = async () => {
    if (!activeThread) return;
    const lastUser = [...activeThread.messages].reverse().find((m) => m.role === 'user');
    if (!lastUser) return;
    // Strip trailing error message before answering offline
    const trimmedMsgs = activeThread.messages.filter((m, idx) => !(idx === activeThread.messages.length - 1 && m.error));
    const baseThread = { ...activeThread, messages: trimmedMsgs };
    setBusy(true);
    try {
      const res = await askAssistant({
        messages: trimmedMsgs,
        settings,
        projectContext: projectContext || undefined,
        forceProvider: 'offline',
      });
      const botMsg: ChatMessage = {
        id: uid('msg'),
        role: 'assistant',
        content: res.content,
        createdAt: Date.now(),
        provider: 'offline',
      };
      await repo.chats.save({ ...baseThread, messages: [...trimmedMsgs, botMsg] });
      setFollowUps(res.followUps ?? []);
    } finally {
      setBusy(false);
    }
  };

  const createChat = async () => {
    const t = await repo.chats.save(newThread());
    setSelectedId(t.id);
    setFollowUps([]);
  };

  const deleteChat = async (t: ChatThread) => {
    const ok = await confirm({
      title: `Delete chat "${t.title}"?`,
      description: 'This conversation will be removed from local storage.',
      confirmLabel: 'Delete chat',
      danger: true,
    });
    if (!ok) return;
    await repo.chats.remove(t.id);
    if (selectedId === t.id) setSelectedId(null);
  };

  const activeCapGroup = ASSISTANT_CAPABILITIES.find((c) => c.id === capTab) ?? ASSISTANT_CAPABILITIES[0];

  return (
    <Page>
      <PageHeader
        eyebrow="Senior FOH & Midas M32 Advisor"
        title="AI Sound Engineering Assistant"
        subtitle="Understand M32 functions, troubleshoot feedback & ground loops, learn EQ & compression reasoning, plan input lists, and get ear-first starting points."
        icon={Bot}
        image="ai"
        compact
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={settings.aiProvider}
              onChange={(e) => update({ aiProvider: e.target.value as AIProvider })}
              className="w-52"
              aria-label="AI Provider"
            >
              <option value="offline">Offline Knowledge Engine</option>
              <option value="gemini">Google Gemini API</option>
              <option value="openai">OpenAI / Local Ollama</option>
            </Select>
            <Link to="/settings">
              <Button size="sm" variant="secondary" icon={<Settings className="h-4 w-4" />}>
                API Keys
              </Button>
            </Link>
          </div>
        }
      />

      {/* Persistent Honest Telemetry Disclaimer */}
      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber/35 bg-amber/10 px-4 py-3 text-xs text-fg">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
        <span>
          <strong>Honest Engineering Notice:</strong> The assistant cannot hear or measure your audio system — no live audio feed or measurement microphone is connected. Every parameter recommendation explains <em>why</em> it works and serves as a starting point to fine-tune by ear in your room.
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
        {/* Threads & Project Context Sidebar */}
        <div className="space-y-4">
          <Panel
            title="Conversations"
            accent="accent"
            bodyClassName="p-3 space-y-2"
            actions={
              <Button size="xs" variant="primary" icon={<MessageSquarePlus className="h-3.5 w-3.5" />} onClick={createChat}>
                New
              </Button>
            }
          >
            <div className="max-h-64 space-y-1.5 overflow-y-auto">
              {(threads ?? []).map((t) => (
                <div
                  key={t.id}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition',
                    t.id === activeThread?.id
                      ? 'border-accent bg-accent/10 text-fg'
                      : 'border-line/60 bg-surface-2/60 text-muted hover:text-fg',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate font-semibold">{t.title}</p>
                    <p className="text-[10px] text-subtle">
                      {t.messages.length} msgs · {timeAgo(t.updatedAt)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteChat(t)}
                    className="text-subtle hover:text-danger"
                    aria-label="Delete conversation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {threads && threads.length === 0 && (
                <p className="py-4 text-center text-xs text-muted">Ask any question to start your first thread.</p>
              )}
            </div>
          </Panel>

          <Panel title="Project Context" subtitle="Share saved patch metadata" icon={Link2} accent="violet" bodyClassName="p-3.5 space-y-3">
            <Toggle
              size="sm"
              checked={attachContext}
              onChange={setAttachContext}
              label={<span className="text-xs">Include my saved project</span>}
            />
            {attachContext && (
              <div className="space-y-2 text-xs">
                <Select value={ctxEventId} onChange={(e) => setCtxEventId(e.target.value)} aria-label="Context event">
                  {events?.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      Event: {ev.name}
                    </option>
                  ))}
                </Select>
                <Select value={ctxConfigId} onChange={(e) => setCtxConfigId(e.target.value)} aria-label="Context M32 scene">
                  {configs?.map((c) => (
                    <option key={c.id} value={c.id}>
                      M32: {c.name}
                    </option>
                  ))}
                </Select>
                <Select value={ctxListId} onChange={(e) => setCtxListId(e.target.value)} aria-label="Context input list">
                  {inputLists?.map((l) => (
                    <option key={l.id} value={l.id}>
                      Patch: {l.name}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </Panel>
        </div>

        {/* Main Chat Panel */}
        <Panel
          title="FOH Engineering Console Chat"
          accent="accent"
          screws
          actions={
            <Badge tone={settings.aiProvider === 'offline' ? 'led' : 'violet'} dot>
              {settings.aiProvider === 'offline'
                ? 'Offline Knowledge Engine'
                : settings.aiProvider === 'gemini'
                  ? `Gemini (${settings.geminiModel})`
                  : `OpenAI (${settings.openaiModel})`}
            </Badge>
          }
        >
          {/* 8 Capability Prompt Launchers (shown prominently when chat is empty, or compact above) */}
          {(!activeThread || activeThread.messages.length === 0) && (
            <div className="mb-6 space-y-3 rounded-2xl border border-line/70 bg-surface-2/60 p-4">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity }}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-accent/40 bg-accent/15 text-accent shadow-glow"
                >
                  <Sparkles className="h-5 w-5" />
                </motion.div>
                <div>
                  <p className="font-display text-lg font-bold text-fg">Select a Live Sound Topic or Ask Anything Below</p>
                  <p className="text-xs text-muted">50+ built-in M32, EQ, compression, routing & troubleshooting playbooks work 100% offline.</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {ASSISTANT_CAPABILITIES.map((cap) => (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => setCapTab(cap.id)}
                    className={cn(
                      'rounded-lg border px-2.5 py-1 text-xs font-medium transition',
                      capTab === cap.id
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-line bg-surface text-muted hover:text-fg',
                    )}
                  >
                    {cap.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {activeCapGroup.prompts.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => sendQuestion(p.prompt)}
                    className="rounded-xl border border-line bg-surface p-3 text-left text-xs transition hover:border-accent/60"
                  >
                    <p className="font-semibold text-fg">{p.label}</p>
                    <p className="mt-0.5 line-clamp-2 text-subtle">{p.prompt}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message History */}
          <div className="max-h-[56vh] space-y-4 overflow-y-auto pr-1">
            {activeThread?.messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  'rounded-2xl border p-4',
                  m.role === 'user'
                    ? 'ml-auto max-w-2xl border-accent/40 bg-accent/10'
                    : m.error
                      ? 'border-danger/40 bg-danger/10'
                      : 'border-line/70 bg-surface-2/70',
                )}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {m.role === 'user' ? (
                      <>
                        <User className="h-4 w-4 text-accent" />
                        <span>Engineer</span>
                      </>
                    ) : (
                      <>
                        <Bot className="h-4 w-4 text-amber" />
                        <span>ProSound Assistant</span>
                        {m.provider && (
                          <Badge tone={m.provider === 'offline' ? 'led' : 'violet'}>
                            {m.provider === 'offline' ? 'Offline Knowledge Engine' : m.provider}
                          </Badge>
                        )}
                      </>
                    )}
                  </div>

                  {m.role === 'assistant' && !m.error && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(m.content);
                        toast.success('Copied response');
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-subtle hover:text-fg"
                    >
                      <ClipboardCopy className="h-3.5 w-3.5" /> Copy
                    </button>
                  )}
                </div>

                {m.role === 'user' ? (
                  <p className="whitespace-pre-wrap text-sm text-fg">{m.content}</p>
                ) : m.error ? (
                  <div className="space-y-3 text-xs">
                    <p className="text-danger">{m.content}</p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="xs"
                        variant="primary"
                        icon={<HardDrive className="h-3.5 w-3.5" />}
                        onClick={retryLastOffline}
                      >
                        Answer with Offline Knowledge Engine
                      </Button>
                    </div>
                  </div>
                ) : (
                  <MarkdownView content={m.content} />
                )}
              </div>
            ))}

            {busy && (
              <div className="flex items-center gap-3 rounded-2xl border border-accent/30 bg-surface-2/60 p-4 text-xs text-accent">
                <span className="h-2.5 w-2.5 animate-ping rounded-full bg-accent" />
                <span>Analysing engineering workflow…</span>
                <Button
                  size="xs"
                  variant="ghost"
                  className="ml-auto"
                  icon={<Square className="h-3 w-3" />}
                  onClick={() => abortRef.current?.abort()}
                >
                  Stop
                </Button>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Suggested Follow-Ups */}
          {followUps.length > 0 && !busy && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="label-caps">Follow-up:</span>
              {followUps.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => sendQuestion(f)}
                  className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs text-accent transition hover:bg-accent/20"
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="mt-4 flex flex-col gap-2 border-t border-line/60 pt-4 sm:flex-row sm:items-end"
          >
            <Textarea
              rows={2}
              value={input}
              maxLength={4000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendQuestion(input);
                }
              }}
              placeholder="Ask about M32 routing, feedback, vocal EQ & compression, DL16 stagebox, soundcheck… (Enter to send)"
              className="flex-1"
            />
            <div className="flex gap-2">
              {activeThread && activeThread.messages.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  icon={<RotateCcw className="h-4 w-4" />}
                  disabled={busy}
                  onClick={() => {
                    const lastUser = [...activeThread.messages].reverse().find((m) => m.role === 'user');
                    if (lastUser) sendQuestion(lastUser.content);
                  }}
                  title="Regenerate last answer"
                />
              )}
              <Button
                type="submit"
                variant="primary"
                loading={busy}
                disabled={!input.trim()}
                icon={<Send className="h-4 w-4" />}
              >
                Send
              </Button>
            </div>
          </form>
        </Panel>
      </div>
    </Page>
  );
}
