import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { ExternalLink, KeyRound, PlugZap, Trash2, Eye } from "lucide-react";

import AdminInput from "../components/form/AdminInput";
import AdminSwitch from "../components/form/AdminSwitch";
import AdminTextarea from "../components/form/AdminTextarea";
import AdminSelect from "../components/form/AdminSelect";
import SkeletonCard from "../../components/common/SkeletonCard";
import ChatbotOverview from "../components/chatbot/ChatbotOverview";
import ChatbotConversations from "../components/chatbot/ChatbotConversations";
import ChatbotNotes from "../components/chatbot/ChatbotNotes";
import { PROVIDERS, PROVIDER_KEYS, SECTIONS, NOTE_LIMITS, usd, apiError } from "../components/chatbot/chatbotMeta";
import {
  getChatbotConfig,
  updateChatbotConfig,
  saveChatbotKey,
  removeChatbotKey,
  testChatbotProvider,
  getChatbotUsage,
  getChatbotKnowledge,
} from "../services/chatbot.service";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "providers", label: "AI providers & keys" },
  { id: "limits", label: "Limits & privacy" },
  { id: "knowledge", label: "Knowledge & widget" },
  { id: "conversations", label: "Conversations" },
];

// Fields the settings form saves (keys have their own endpoint).
const toPayload = (c) => ({
  enabled: c.enabled,
  provider: c.provider,
  fallbackProvider: c.fallbackProvider,
  providers: Object.fromEntries(
    PROVIDER_KEYS.map((p) => [
      p,
      { model: c.providers[p].model.trim(), inputPrice: Number(c.providers[p].inputPrice), outputPrice: Number(c.providers[p].outputPrice) },
    ]),
  ),
  lowReasoning: c.lowReasoning,
  limits: Object.fromEntries(Object.entries(c.limits).map(([k, v]) => [k, Number(v)])),
  botName: c.botName.trim(),
  // Only sent once the backend knows the setting (older backends reject unknown fields).
  ...(c.persona ? { persona: c.persona } : {}),
  greeting: c.greeting.trim(),
  suggestedQuestions: c.suggestedQuestions.map((q) => q.trim()).filter(Boolean),
  instructions: c.instructions.trim(),
  customKnowledge: c.customKnowledge.trim(),
  // Only sent once the backend returns notes (older backends reject unknown fields).
  ...(Array.isArray(c.notes)
    ? { notes: c.notes.map((n) => ({ title: n.title.trim(), body: n.body.trim(), enabled: n.enabled })) }
    : {}),
  sections: c.sections,
  pausedMessage: c.pausedMessage.trim(),
  position: c.position,
  saveConversations: c.saveConversations,
  retentionDays: Number(c.retentionDays),
});

const problemWith = (c) => {
  if (c.fallbackProvider && c.fallbackProvider === c.provider) return "The fallback provider must be different from the main one";
  for (const p of PROVIDER_KEYS) {
    if (!c.providers[p].model.trim()) return `${PROVIDERS[p].label}: enter a model name`;
    if (!(Number(c.providers[p].inputPrice) >= 0) || !(Number(c.providers[p].outputPrice) >= 0)) return `${PROVIDERS[p].label}: prices must be 0 or more`;
  }
  if (!c.botName.trim()) return "Give the bot a name";
  if (Array.isArray(c.notes)) {
    const untitled = c.notes.findIndex((n) => !n.title.trim());
    if (untitled !== -1) return `Personal notes: give note ${untitled + 1} a title, or delete it`;
    if (c.notes.reduce((sum, n) => sum + n.body.trim().length, 0) > NOTE_LIMITS.total)
      return `Personal notes can total at most ${NOTE_LIMITS.total.toLocaleString()} characters`;
  }
  if (!c.pausedMessage.trim()) return "Write the message visitors see while the bot is paused";
  if (c.enabled && !c.providers[c.provider].hasKey) return `Save a ${PROVIDERS[c.provider].label} API key before turning the chatbot on`;
  return null;
};

function Section({ title, description, children, right }) {
  return (
    <section className="card space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-title">{title}</h2>
          {description && <p className="text-small mt-1">{description}</p>}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

function NumberField({ label, value, onChange, hint, step = 1, min = 0 }) {
  return (
    <div>
      <AdminInput label={label} type="number" inputMode="decimal" min={min} step={step} value={value} onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="text-small mt-1.5">{hint}</p>}
    </div>
  );
}

/* ---------- one provider card: key + model + prices + test ---------- */

function ProviderCard({ name, draft, setProvider, onConfigReplaced, active, fallback }) {
  const meta = PROVIDERS[name];
  const p = draft.providers[name];
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [test, setTest] = useState(null);

  const saveKey = async () => {
    try {
      setBusy(true);
      onConfigReplaced(await saveChatbotKey(name, key.trim()));
      setKey("");
      setTest(null);
      toast.success(`${meta.label} key saved (encrypted)`);
    } catch (error) {
      toast.error(apiError(error, "Failed to save key"));
    } finally {
      setBusy(false);
    }
  };

  const removeKey = async () => {
    if (!window.confirm(`Remove the ${meta.label} API key?${active ? " This provider is active, so the chatbot will stop answering." : ""}`)) return;
    try {
      setBusy(true);
      onConfigReplaced(await removeChatbotKey(name));
      setTest(null);
      toast.success("Key removed");
    } catch (error) {
      toast.error(apiError(error, "Failed to remove key"));
    } finally {
      setBusy(false);
    }
  };

  const runTest = async () => {
    try {
      setBusy(true);
      setTest(await testChatbotProvider(name));
    } catch (error) {
      toast.error(apiError(error, "Test failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-label">{meta.label}</h3>
          {active && <span className="rounded-full bg-primary text-background px-2 py-0.5 text-[11px]">Main</span>}
          {fallback && <span className="rounded-full bg-surface px-2 py-0.5 text-[11px]">Fallback</span>}
        </div>
        <span className="text-small inline-flex items-center gap-1.5">
          <KeyRound size={14} />
          {p.hasKey ? `Key saved · ends in ${p.keyHint}` : "No key saved"}
        </span>
      </div>

      <p className="text-small">{meta.note}</p>

      <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
        <AdminInput
          label={p.hasKey ? "Replace API key" : "API key"}
          type="password"
          autoComplete="off"
          name={`key-${name}`}
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder={meta.keyPlaceholder}
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={saveKey}
            disabled={busy || key.trim().length < 10}
            className="h-control px-5 rounded-control bg-primary text-background text-label disabled:opacity-40"
          >
            Save key
          </button>
          {p.hasKey && (
            <button type="button" onClick={removeKey} disabled={busy} aria-label="Remove key" className="h-control px-3 rounded-control border border-border text-red-500 hover:bg-surface">
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
      <p className="text-small">
        Get a key at{" "}
        <a href={meta.keyUrl} target="_blank" rel="noreferrer" className="underline inline-flex items-center gap-1">
          {new URL(meta.keyUrl).host} <ExternalLink size={12} />
        </a>
        . Keys are encrypted on the server and never shown again; only the last 4 characters are kept for reference.
      </p>

      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <AdminInput label="Model" list={`models-${name}`} value={p.model} onChange={(e) => setProvider(name, { model: e.target.value })} />
          <datalist id={`models-${name}`}>
            {meta.models.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>
        <NumberField label="Input price ($ / 1M tokens)" step="0.001" value={p.inputPrice} onChange={(v) => setProvider(name, { inputPrice: v })} />
        <NumberField label="Output price ($ / 1M tokens)" step="0.001" value={p.outputPrice} onChange={(v) => setProvider(name, { outputPrice: v })} />
      </div>
      <p className="text-small">
        Prices are only used to work out spend for your budget, so copy them from the{" "}
        <a href={meta.pricingUrl} target="_blank" rel="noreferrer" className="underline inline-flex items-center gap-1">
          pricing page <ExternalLink size={12} />
        </a>{" "}
        for the model you choose. Save settings before testing a changed model name.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={runTest}
          disabled={busy || !p.hasKey}
          className="h-control px-4 rounded-control border border-border text-label inline-flex items-center gap-2 hover:bg-surface disabled:opacity-40"
        >
          <PlugZap size={16} /> {busy ? "Working…" : "Test connection"}
        </button>
        {test &&
          (test.ok ? (
            <span className="text-small text-green-600">
              Works · {test.model} replied &quot;{test.reply}&quot; in {test.ms} ms · cost {usd(test.costUsd)}
            </span>
          ) : (
            <span className="text-small text-red-500 break-words">Failed · {test.error}</span>
          ))}
      </div>
    </div>
  );
}

/* ---------- page ---------- */

function Chatbot() {
  const [tab, setTab] = useState("overview");
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [usage, setUsage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null);

  const loadUsage = useCallback(() => {
    getChatbotUsage(30)
      .then(setUsage)
      .catch((error) => toast.error(apiError(error, "Failed to load usage")));
  }, []);

  useEffect(() => {
    getChatbotConfig()
      .then((config) => {
        setSaved(config);
        setDraft(config);
      })
      .catch((error) => toast.error(apiError(error, "Failed to load chatbot settings")));
    loadUsage();
  }, [loadUsage]);

  const dirty = useMemo(
    () => saved && draft && JSON.stringify(toPayload(saved)) !== JSON.stringify(toPayload(draft)),
    [saved, draft],
  );

  if (!draft) return <SkeletonCard />;

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const setLimit = (key, value) => setDraft((d) => ({ ...d, limits: { ...d.limits, [key]: value } }));
  const setProvider = (name, patch) =>
    setDraft((d) => ({ ...d, providers: { ...d.providers, [name]: { ...d.providers[name], ...patch } } }));

  // A key save/removal returns the full saved config. Keep unsaved edits,
  // and only take the key status from the server.
  const onConfigReplaced = (config) => {
    setSaved((s) => ({ ...s, providers: config.providers }));
    setDraft((d) => ({
      ...d,
      providers: Object.fromEntries(
        PROVIDER_KEYS.map((p) => [p, { ...d.providers[p], hasKey: config.providers[p].hasKey, keyHint: config.providers[p].keyHint }]),
      ),
    }));
    loadUsage();
  };

  const save = async () => {
    const problem = problemWith(draft);
    if (problem) {
      toast.error(problem);
      return;
    }
    try {
      setSaving(true);
      const config = await updateChatbotConfig(toPayload(draft));
      setSaved(config);
      setDraft(config);
      setPreview(null);
      loadUsage();
      toast.success("Chatbot settings saved");
    } catch (error) {
      toast.error(apiError(error, "Failed to save chatbot settings"));
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = async (next) => {
    const nextDraft = { ...draft, enabled: next };
    const problem = problemWith(nextDraft);
    if (problem) {
      toast.error(problem);
      return;
    }
    // The master switch saves at once (with any other pending edits), so
    // turning the bot off never waits on a forgotten Save button.
    try {
      setSaving(true);
      const config = await updateChatbotConfig(toPayload(nextDraft));
      setSaved(config);
      setDraft(config);
      loadUsage();
      toast.success(next ? "Chatbot is on" : "Chatbot is off");
    } catch (error) {
      toast.error(apiError(error, "Failed to update"));
    } finally {
      setSaving(false);
    }
  };

  const loadPreview = async () => {
    try {
      setPreview(await getChatbotKnowledge());
    } catch (error) {
      toast.error(apiError(error, "Failed to build preview"));
    }
  };

  const l = draft.limits;
  const keyed = PROVIDER_KEYS.filter((p) => draft.providers[p].hasKey);

  return (
    <div className="w-full space-y-6">
      <div className="card flex items-start justify-between gap-4">
        <div>
          <h2 className="text-title">AI Chatbot</h2>
          <p className="text-small mt-1">
            A chat bubble on your public site that answers visitors&apos; questions from your portfolio. This switch shows or
            hides it everywhere and takes effect immediately.
          </p>
        </div>
        <AdminSwitch checked={draft.enabled} onChange={toggleEnabled} />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`h-control px-4 rounded-control text-label whitespace-nowrap transition ${
              tab === t.id ? "bg-primary text-background" : "bg-surface hover:opacity-80"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <ChatbotOverview usage={usage} config={saved} />}

      {tab === "providers" && (
        <>
          <Section title="Which AI answers" description="The fallback is tried once if the main provider fails (wrong key, outage, quota used up).">
            <div className="grid gap-4 md:grid-cols-2">
              <AdminSelect
                label="Main provider"
                value={draft.provider}
                onChange={(e) => set({ provider: e.target.value, fallbackProvider: draft.fallbackProvider === e.target.value ? "" : draft.fallbackProvider })}
                options={PROVIDER_KEYS.map((p) => ({ value: p, label: `${PROVIDERS[p].label}${draft.providers[p].hasKey ? "" : " (no key yet)"}` }))}
              />
              <AdminSelect
                label="Fallback provider"
                value={draft.fallbackProvider}
                onChange={(e) => set({ fallbackProvider: e.target.value })}
                options={[
                  { value: "", label: "None" },
                  ...PROVIDER_KEYS.filter((p) => p !== draft.provider).map((p) => ({
                    value: p,
                    label: `${PROVIDERS[p].label}${draft.providers[p].hasKey ? "" : " (no key yet)"}`,
                  })),
                ]}
              />
            </div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-label">Keep reasoning low</h3>
                <p className="text-small mt-1">
                  Newer models can &quot;think&quot; before answering, and thinking is billed as output. Portfolio questions don&apos;t
                  need it, so this asks supported models to think as little as possible: faster and cheaper.
                </p>
              </div>
              <AdminSwitch checked={draft.lowReasoning} onChange={(v) => set({ lowReasoning: v })} />
            </div>
            {keyed.length === 0 && <p className="text-small text-amber-600">Save at least one API key below to turn the chatbot on.</p>}
          </Section>

          {PROVIDER_KEYS.map((name) => (
            <ProviderCard
              key={name}
              name={name}
              draft={draft}
              setProvider={setProvider}
              onConfigReplaced={onConfigReplaced}
              active={draft.provider === name}
              fallback={draft.fallbackProvider === name}
            />
          ))}
        </>
      )}

      {tab === "limits" && (
        <>
          <Section
            title="Budget"
            description="When a budget is used up, the bot pauses itself and visitors see your paused message until the period resets. 0 means no limit."
          >
            <div className="grid gap-4 md:grid-cols-3">
              <NumberField label="Monthly budget (USD)" step="0.01" value={l.monthlyBudgetUsd} onChange={(v) => setLimit("monthlyBudgetUsd", v)} hint="Resets on the 1st (UTC)." />
              <NumberField label="Daily budget (USD)" step="0.01" value={l.dailyBudgetUsd} onChange={(v) => setLimit("dailyBudgetUsd", v)} hint="Resets at 00:00 UTC (05:45 Nepal)." />
              <NumberField label="Alert at (% of monthly budget)" value={l.alertAtPercent} onChange={(v) => setLimit("alertAtPercent", v)} hint="Bell + email, once a month. 0 = off." />
            </div>
            {Number(l.monthlyBudgetUsd) === 0 && (
              <p className="text-small text-red-500">With no monthly budget, nothing in the app stops spending. Set one, or rely on a spending cap at the provider.</p>
            )}
          </Section>

          <Section title="Usage limits" description="Protect the budget from spam and bots. 0 means no limit where noted.">
            <div className="grid gap-4 md:grid-cols-3">
              <NumberField label="Messages per visitor per minute" min={1} value={l.perIpPerMinute} onChange={(v) => setLimit("perIpPerMinute", v)} />
              <NumberField label="Messages per visitor per day" min={1} value={l.perIpPerDay} onChange={(v) => setLimit("perIpPerDay", v)} />
              <NumberField label="Messages per day, whole site" value={l.dailyMessageCap} onChange={(v) => setLimit("dailyMessageCap", v)} hint="0 = no cap." />
              <NumberField label="Max question length (characters)" min={50} value={l.maxMessageChars} onChange={(v) => setLimit("maxMessageChars", v)} />
              <NumberField
                label="Max answer tokens"
                min={64}
                value={l.maxOutputTokens}
                onChange={(v) => setLimit("maxOutputTokens", v)}
                hint="Includes any thinking. Too low can cut answers off; 400–800 suits most models."
              />
              <NumberField label="Earlier messages sent as context" value={l.historyMessages} onChange={(v) => setLimit("historyMessages", v)} hint="More context = more input tokens per message." />
            </div>
          </Section>

          <Section title="Paused message" description="Shown to visitors when a budget or limit has paused the bot.">
            <AdminTextarea label="Message" className="min-h-24" value={draft.pausedMessage} maxLength={300} onChange={(e) => set({ pausedMessage: e.target.value })} />
          </Section>

          <Section
            title="Conversation history"
            description="Saved chats appear under Conversations and are deleted automatically after the retention period. Spend totals are counted either way."
            right={<AdminSwitch checked={draft.saveConversations} onChange={(v) => set({ saveConversations: v })} />}
          >
            <div className="max-w-xs">
              <NumberField label="Keep chats for (days)" min={1} value={draft.retentionDays} onChange={(v) => set({ retentionDays: v })} />
            </div>
          </Section>
        </>
      )}

      {tab === "knowledge" && (
        <>
          <Section title="What the bot knows" description="Built automatically from the visible items in your portfolio sections. Hidden items are never included.">
            <div className="grid gap-3 md:grid-cols-2">
              {Object.entries(SECTIONS).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between gap-4 rounded-2xl bg-surface px-4 py-3">
                  <span className="text-small">{label}</span>
                  <AdminSwitch checked={draft.sections[key]} onChange={(v) => set({ sections: { ...draft.sections, [key]: v } })} />
                </div>
              ))}
            </div>
            <AdminTextarea
              label={`Other notes, free text (${draft.customKnowledge.length.toLocaleString()} / 20,000)`}
              value={draft.customKnowledge}
              maxLength={20000}
              onChange={(e) => set({ customKnowledge: e.target.value })}
              placeholder={"Facts that aren't elsewhere on the site, for example:\n- Available for freelance work from January; rates on request.\n- Based in Kathmandu, works remotely in any time zone.\n- Prefers email for first contact."}
            />
            <AdminTextarea
              label="Extra instructions"
              className="min-h-28"
              value={draft.instructions}
              maxLength={3000}
              onChange={(e) => set({ instructions: e.target.value })}
              placeholder={'Optional. e.g. "Answer in first person as me." or "Always end by suggesting the contact form for job offers."'}
            />
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={loadPreview} className="h-control px-4 rounded-control border border-border text-label inline-flex items-center gap-2 hover:bg-surface">
                <Eye size={16} /> Preview what the AI receives
              </button>
              {dirty && <span className="text-small">Save first to preview your latest edits.</span>}
            </div>
            {preview && (
              <div className="space-y-2">
                <p className="text-small">
                  ≈ {preview.systemTokens.toLocaleString()} tokens sent with every question · ≈ {usd(preview.estimatedCostPerMessage)} per message
                  with the main provider
                </p>
                <pre className="max-h-96 overflow-auto rounded-2xl bg-surface p-4 text-xs whitespace-pre-wrap break-words">{preview.systemPrompt}</pre>
              </div>
            )}
          </Section>

          {Array.isArray(draft.notes) && (
            <Section
              title="Personal notes"
              description="Things your portfolio doesn't say: what you're looking for, availability, how you work. One topic per note; add or edit them any time and save. The bot answers from these as facts."
            >
              <ChatbotNotes notes={draft.notes} onChange={(notes) => set({ notes })} />
            </Section>
          )}

          <Section title="Chat widget">
            <div className="space-y-2">
              <AdminSelect
                label="Voice"
                value={draft.persona || "owner"}
                onChange={(e) => set({ persona: e.target.value })}
                options={[
                  { value: "owner", label: "Speaks as me, in the first person" },
                  { value: "assistant", label: "An assistant that talks about me" },
                ]}
              />
              <p className="text-small">
                {(draft.persona || "owner") === "owner"
                  ? "Answers sound like you (\u201cI built\u2026\u201d). The widget still says it's an AI assistant, and the bot admits it if asked."
                  : "Answers refer to you by first name, like a receptionist for your portfolio."}
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <AdminInput label="Bot name" value={draft.botName} maxLength={60} onChange={(e) => set({ botName: e.target.value })} />
              <AdminSelect
                label="Position"
                value={draft.position}
                onChange={(e) => set({ position: e.target.value })}
                options={[
                  { value: "right", label: "Bottom right" },
                  { value: "left", label: "Bottom left" },
                ]}
              />
            </div>
            <AdminTextarea label="Greeting" className="min-h-24" value={draft.greeting} maxLength={300} onChange={(e) => set({ greeting: e.target.value })} />
            <div className="space-y-2">
              <p className="text-label">Suggested questions (up to 6)</p>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <AdminInput
                  key={i}
                  label=""
                  aria-label={`Suggested question ${i + 1}`}
                  value={draft.suggestedQuestions[i] || ""}
                  maxLength={120}
                  onChange={(e) => {
                    const next = [...draft.suggestedQuestions];
                    next[i] = e.target.value;
                    set({ suggestedQuestions: next });
                  }}
                  placeholder={i === 0 ? "What do you work on?" : ""}
                />
              ))}
            </div>
          </Section>
        </>
      )}

      {tab === "conversations" && <ChatbotConversations saving={saving} />}

      {["providers", "limits", "knowledge"].includes(tab) && (
        <div className="sticky bottom-4 z-10 flex items-center justify-between gap-4 card py-3">
          <p className="text-small">
            {dirty ? "You have unsaved changes." : saved.updatedAt ? `Last saved ${new Date(saved.updatedAt).toLocaleString()}` : "Not saved yet"}
          </p>
          <button
            type="button"
            onClick={save}
            disabled={saving || !dirty}
            className="h-control px-6 rounded-control bg-primary text-background text-label transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      )}
    </div>
  );
}

export default Chatbot;
