import { ArrowDown, ArrowUp, Plus, Sparkles, Trash2 } from "lucide-react";

import AdminInput from "../form/AdminInput";
import AdminSwitch from "../form/AdminSwitch";
import AdminTextarea from "../form/AdminTextarea";
import { NOTE_LIMITS, SUGGESTED_TOPICS } from "./chatbotMeta";

/*
  Personal notes for the chatbot: one topic per note, built up over time.
  A note with no text yet is kept as a reminder and isn't sent to the AI.
*/

const hintFor = (title) =>
  SUGGESTED_TOPICS.find((t) => t.title.toLowerCase() === title.trim().toLowerCase())?.hint ||
  "Write it the way you'd say it. The bot uses this as fact, so keep it true.";

const btn = "h-control px-4 rounded-control border border-border text-label inline-flex items-center gap-2 hover:bg-surface disabled:opacity-50";
const iconBtn = "size-9 inline-flex items-center justify-center rounded-full border border-border hover:bg-surface disabled:opacity-40";

function ChatbotNotes({ notes, onChange }) {
  const total = notes.reduce((sum, n) => sum + n.body.length, 0);
  const missing = SUGGESTED_TOPICS.filter((t) => !notes.some((n) => n.title.trim().toLowerCase() === t.title.toLowerCase()));
  const full = notes.length >= NOTE_LIMITS.max;

  const update = (i, patch) => onChange(notes.map((n, j) => (j === i ? { ...n, ...patch } : n)));
  const move = (i, dir) => {
    const next = [...notes];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };
  const remove = (i) => onChange(notes.filter((_, j) => j !== i));
  const add = (title = "") => onChange([...notes, { title, body: "", enabled: true }]);
  const addSuggested = () =>
    onChange([...notes, ...missing.slice(0, NOTE_LIMITS.max - notes.length).map((t) => ({ title: t.title, body: "", enabled: true }))]);

  return (
    <div className="space-y-4">
      <p className={`text-small ${total > NOTE_LIMITS.total ? "text-red-500" : ""}`}>
        {notes.length} / {NOTE_LIMITS.max} notes · {total.toLocaleString()} / {NOTE_LIMITS.total.toLocaleString()} characters
      </p>

      {notes.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border p-6 text-center space-y-2">
          <p className="text-label">No personal notes yet</p>
          <p className="text-small">
            Start with the suggested topics and fill them in whenever you like. Empty notes are saved as reminders and never sent to the AI.
          </p>
        </div>
      )}

      {notes.map((note, i) => {
        const empty = !note.body.trim();
        return (
          <div key={i} className={`rounded-2xl border border-border p-4 space-y-3 ${note.enabled ? "" : "opacity-60"}`}>
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-48 flex-1">
                <AdminInput
                  label={`Note ${i + 1}`}
                  value={note.title}
                  maxLength={NOTE_LIMITS.title}
                  placeholder="Topic, e.g. What I'm looking for"
                  onChange={(e) => update(i, { title: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2 pb-1">
                <button type="button" className={iconBtn} aria-label={`Move note ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp size={16} />
                </button>
                <button
                  type="button"
                  className={iconBtn}
                  aria-label={`Move note ${i + 1} down`}
                  disabled={i === notes.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown size={16} />
                </button>
                <button type="button" className={`${iconBtn} text-red-500`} aria-label={`Delete note ${i + 1}`} onClick={() => remove(i)}>
                  <Trash2 size={16} />
                </button>
                <span className="text-small ml-2">Use</span>
                <AdminSwitch checked={note.enabled} onChange={(v) => update(i, { enabled: v })} />
              </div>
            </div>
            <AdminTextarea
              label=""
              aria-label={`Note ${i + 1} text`}
              className="min-h-28"
              value={note.body}
              maxLength={NOTE_LIMITS.body}
              placeholder={hintFor(note.title)}
              onChange={(e) => update(i, { body: e.target.value })}
            />
            <p className="text-small">
              {!note.enabled
                ? "Switched off: kept here but not sent to the AI."
                : empty
                  ? "Not used yet: add some text and the bot will start using it."
                  : `${note.body.length.toLocaleString()} / ${NOTE_LIMITS.body.toLocaleString()} characters`}
            </p>
          </div>
        );
      })}

      <div className="flex flex-wrap gap-3">
        <button type="button" className={btn} disabled={full} onClick={() => add()}>
          <Plus size={16} /> Add note
        </button>
        {missing.length > 0 && (
          <button type="button" className={btn} disabled={full} onClick={addSuggested}>
            <Sparkles size={16} /> Add suggested topics ({missing.length})
          </button>
        )}
      </div>
    </div>
  );
}

export default ChatbotNotes;
