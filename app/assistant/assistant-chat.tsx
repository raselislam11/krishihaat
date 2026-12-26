"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Loader2, Send, Sparkles, UserRound } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/api-client";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
};

const SUGGESTIONS = [
  "Which mango batches are available now?",
  "Show me honey batches with price per kg.",
  "What is the cheapest open harvest?",
  "Which batches are harvested soonest?",
];

// buyer-এর AI সহায়ক চ্যাট: live open batch ডাটার ভিত্তিতে উত্তর দেয়
export function AssistantChat({ userName }: { userName?: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Assalamu Alaikum${userName ? `, ${userName}` : ""}! I am the KrishiHaat Farm Assistant. Ask me about available harvest batches, prices, minimum order quantities, delivery charges or harvest dates.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const idRef = useRef(1);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  function nextId() {
    const id = `msg-${idRef.current}`;
    idRef.current += 1;
    return id;
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError("");
    setMessages((previous) => [
      ...previous,
      { id: nextId(), role: "user", content: trimmed },
    ]);
    setInput("");
    setSending(true);

    try {
      const response = await apiFetch<{ success: boolean; reply: string }>(
        "/api/ai/assistant",
        {
          method: "POST",
          body: JSON.stringify({ message: trimmed }),
        }
      );
      setMessages((previous) => [
        ...previous,
        { id: nextId(), role: "assistant", content: response.reply },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "The assistant could not reply right now. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Farm Assistant"
        description="Ask about live harvest batches in Bangla or English."
        action={
          <Link
            href="/batches"
            className="inline-flex h-10 items-center gap-2 rounded-xl border bg-background px-4 text-sm font-semibold hover:bg-muted"
          >
            Browse Harvests
          </Link>
        }
      />

      <div className="flex h-[calc(100vh-19rem)] min-h-[420px] flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 md:p-5">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-2.5 ${
                message.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <span
                className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full ${
                  message.role === "assistant"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {message.role === "assistant" ? (
                  <Bot className="size-4" />
                ) : (
                  <UserRound className="size-4" />
                )}
              </span>
              <div
                className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  message.role === "assistant"
                    ? "rounded-tl-sm border bg-muted/50"
                    : "rounded-tr-sm bg-primary text-primary-foreground"
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex gap-2.5">
              <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Bot className="size-4" />
              </span>
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border bg-muted/50 px-4 py-2.5 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {messages.length <= 1 && (
          <div className="border-t px-4 py-3 md:px-5">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Sparkles className="size-3.5" /> Try asking
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={sending}
                  onClick={() => sendMessage(suggestion)}
                  className="rounded-full border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/40 hover:bg-muted disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="mx-4 mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 md:mx-5">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t bg-background p-3 md:p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={2000}
            disabled={sending}
            placeholder="Ask about available harvests..."
            aria-label="Message for farm assistant"
            className="h-11 flex-1 rounded-xl border bg-background px-3.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>

      <p className="mt-3 text-center text-xs text-muted-foreground">
        Answers are based on currently open harvest batches. Please confirm details on the
        batch page before ordering.
      </p>
    </div>
  );
}
