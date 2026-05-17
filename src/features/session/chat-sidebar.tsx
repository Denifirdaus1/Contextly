"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, Sparkles } from "lucide-react";

type PersistedMessage = {
  id: string;
  role: string;
  content: string;
};

type ChatSidebarProps = {
  sessionId: string;
  initialMessages: PersistedMessage[];
};

export function ChatSidebar({ sessionId, initialMessages }: ChatSidebarProps) {
  const [input, setInput] = useState("");
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const api = `/api/sessions/${sessionId}/chat`;

  const messagesFromDb = useMemo<UIMessage[]>(
    () =>
      initialMessages
        .filter((message) => message.role === "user" || message.role === "assistant")
        .map((message) => ({
          id: message.id,
          role: message.role as "user" | "assistant",
          parts: [{ type: "text", text: message.content }],
        })),
    [initialMessages],
  );

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api }),
    messages: messagesFromDb,
  });

  const isBusy = status === "submitted" || status === "streaming";
  const isWaitingForFirstToken =
    status === "submitted" &&
    messages.length > 0 &&
    messages[messages.length - 1]?.role === "user";

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isWaitingForFirstToken]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();

    if (!text || isBusy) {
      return;
    }

    sendMessage({ text });
    setInput("");
  }

  return (
    <div className="flex min-h-[620px] flex-col">
      <div className="mb-4 flex items-center gap-2 text-[#53685c]">
        <Sparkles className="size-5" />
        <h2 className="font-semibold">AI session chat</h2>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <p className="text-sm leading-6 text-[#62665f]">
            Continue the brainstorming thread while you inspect the dashboard.
          </p>
        ) : (
          messages.map((message) => <SidebarBubble key={message.id} message={message} />)
        )}

        {isWaitingForFirstToken ? <SidebarThinking /> : null}

        {error ? <p className="text-sm text-[#9b2c2c]">{error.message}</p> : null}

        <div ref={scrollEndRef} />
      </div>

      <form className="mt-4 flex items-end gap-2 border-t border-[#e2e2db] pt-4" onSubmit={handleSubmit}>
        <label htmlFor="session-sidebar-input" className="sr-only">
          Ask Contextly
        </label>
        <textarea
          id="session-sidebar-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          rows={3}
          placeholder={isBusy ? "Contextly is thinking..." : "Ask about this dashboard..."}
          className="min-h-20 flex-1 resize-none rounded-md border border-[#d3d6ce] bg-[#fbfbf8] p-3 text-sm leading-6 outline-none transition focus:border-[#748c74]"
        />
        <button
          type="submit"
          disabled={isBusy || input.trim().length === 0}
          aria-label="Send message"
          className="grid size-11 cursor-pointer place-items-center rounded-full bg-[#2f4f43] text-white transition hover:bg-[#243d34] focus:outline-none focus:ring-2 focus:ring-[#748c74] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ArrowUp className="size-4" />
        </button>
      </form>
    </div>
  );
}

function SidebarBubble({ message }: { message: UIMessage }) {
  const isUser = message.role === "user";
  return (
    <article
      className={
        isUser
          ? "rounded-md border border-[#d6d8d1] bg-[#fbfbf8] p-3"
          : "rounded-md border border-[#d7e0d4] bg-[#f4f8f1] p-3"
      }
    >
      <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#718071]">
        {isUser ? "You" : "Contextly"}
      </p>
      <div className="space-y-2 text-sm leading-6 text-[#3d423b]">
        {message.parts.map((part, index) => {
          if (part.type === "text") {
            return (
              <p key={`${message.id}-${index}`} className="whitespace-pre-wrap">
                {part.text}
              </p>
            );
          }

          if (part.type.startsWith("tool-")) {
            return (
              <p key={`${message.id}-${index}`} className="text-inherit opacity-65">
                Updating session...
              </p>
            );
          }

          return null;
        })}
      </div>
    </article>
  );
}

function SidebarThinking() {
  return (
    <div className="flex items-center gap-2 rounded-md border border-[#d7e0d4] bg-[#f4f8f1] p-3 text-sm text-[#53685c]">
      <span className="inline-flex gap-1">
        <span className="size-1.5 animate-pulse rounded-full bg-[#53685c] [animation-delay:-0.3s]" />
        <span className="size-1.5 animate-pulse rounded-full bg-[#53685c] [animation-delay:-0.15s]" />
        <span className="size-1.5 animate-pulse rounded-full bg-[#53685c]" />
      </span>
      Thinking
    </div>
  );
}
