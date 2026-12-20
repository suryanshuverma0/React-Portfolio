import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { ArrowLeft, Trash2 } from "lucide-react";

import ConfirmModal from "../ui/ConfirmModal";
import {
  getChatbotConversations,
  getChatbotConversation,
  deleteChatbotConversation,
  deleteAllChatbotConversations,
} from "../../services/chatbot.service";
import { apiError, usd } from "./chatbotMeta";

function ConversationView({ id, onBack, onDeleted }) {
  const [conversation, setConversation] = useState(null);

  useEffect(() => {
    getChatbotConversation(id)
      .then(setConversation)
      .catch((error) => toast.error(apiError(error, "Failed to load conversation")));
  }, [id]);

  const remove = async () => {
    try {
      await deleteChatbotConversation(id);
      toast.success("Conversation deleted");
      onDeleted();
    } catch (error) {
      toast.error(apiError(error, "Failed to delete"));
    }
  };

  return (
    <div className="card space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-label hover:opacity-70">
          <ArrowLeft size={16} /> All conversations
        </button>
        <button type="button" onClick={remove} className="inline-flex items-center gap-2 text-small text-red-500 hover:opacity-70">
          <Trash2 size={14} /> Delete
        </button>
      </div>

      {!conversation ? (
        <p className="text-small">Loading…</p>
      ) : (
        <>
          <p className="text-small">
            Started {new Date(conversation.createdAt).toLocaleString()}
            {conversation.country ? ` · ${conversation.country}` : ""}
            {conversation.page ? ` · on ${conversation.page}` : ""} · cost {usd(conversation.costUsd)} · deleted automatically{" "}
            {new Date(conversation.expiresAt).toLocaleDateString()}
          </p>
          <div className="space-y-3">
            {conversation.messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap break-words ${
                    m.role === "user" ? "bg-primary text-background" : "bg-surface"
                  }`}
                >
                  {m.content}
                  {m.role === "assistant" && m.model && (
                    <p className="mt-1.5 text-[11px] opacity-60">
                      {m.model} · {m.inputTokens}+{m.outputTokens} tokens · {usd(m.costUsd)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ChatbotConversations({ saving }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    getChatbotConversations(page)
      .then(setResult)
      .catch((error) => toast.error(apiError(error, "Failed to load conversations")));
  }, [page]);

  useEffect(load, [load]);

  if (openId) {
    return (
      <ConversationView
        id={openId}
        onBack={() => setOpenId(null)}
        onDeleted={() => {
          setOpenId(null);
          load();
        }}
      />
    );
  }

  const removeAll = async () => {
    try {
      setBusy(true);
      const { deleted } = await deleteAllChatbotConversations();
      toast.success(`Deleted ${deleted} conversation${deleted === 1 ? "" : "s"}`);
      setConfirmAll(false);
      setPage(1);
      load();
    } catch (error) {
      toast.error(apiError(error, "Failed to delete"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-title">Conversations</h2>
          <p className="text-small mt-1">
            What visitors asked and what the bot answered. Turn saving on or off and set how long chats are kept under
            Limits & privacy.
          </p>
        </div>
        {result?.items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmAll(true)}
            disabled={saving}
            className="h-control px-4 rounded-control border border-border text-small text-red-500 hover:bg-surface"
          >
            Delete all
          </button>
        )}
      </div>

      {!result ? (
        <p className="text-small">Loading…</p>
      ) : result.items.length === 0 ? (
        <p className="text-small">No saved conversations yet.</p>
      ) : (
        <>
          <ul className="divide-y divide-border">
            {result.items.map((c) => (
              <li key={c.conversationId}>
                <button
                  type="button"
                  onClick={() => setOpenId(c.conversationId)}
                  className="w-full text-left py-3 flex items-start justify-between gap-4 hover:opacity-80"
                >
                  <span className="min-w-0">
                    <span className="block text-label truncate">{c.firstMessage || "(empty)"}</span>
                    <span className="block text-small mt-0.5">
                      {new Date(c.updatedAt).toLocaleString()}
                      {c.country ? ` · ${c.country}` : ""} · {Math.round(c.messageCount / 2)} question
                      {c.messageCount === 2 ? "" : "s"}
                    </span>
                  </span>
                  <span className="text-small tabular-nums shrink-0">{usd(c.costUsd)}</span>
                </button>
              </li>
            ))}
          </ul>

          {result.pagination.pages > 1 && (
            <div className="mt-4 flex items-center justify-between text-small">
              <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40">
                ← Newer
              </button>
              <span>
                Page {page} of {result.pagination.pages}
              </span>
              <button
                type="button"
                disabled={page >= result.pagination.pages}
                onClick={() => setPage(page + 1)}
                className="disabled:opacity-40"
              >
                Older →
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={confirmAll}
        title="Delete all conversations?"
        message="Every saved chat is removed permanently. Usage and spend totals are kept."
        confirmText="Delete all"
        loading={busy}
        onConfirm={removeAll}
        onCancel={() => setConfirmAll(false)}
      />
    </div>
  );
}

export default ChatbotConversations;
