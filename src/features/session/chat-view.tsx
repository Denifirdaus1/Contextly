"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, FileImage, FileText, Plus } from "lucide-react";

import { FloatingContinueCta } from "@/features/session/floating-continue-cta";

type PersistedMessage = {
  id: string;
  role: string;
  content: string;
};

type SourcePreview = {
  id: string;
  title: string;
  modality: string | null;
  file_name: string | null;
};

type ChatViewProps = {
  sessionId: string;
  initialMessages: PersistedMessage[];
  sessionStatus: string;
  sources?: SourcePreview[];
};

export function ChatView({
  sessionId,
  initialMessages,
  sessionStatus,
  sources = [],
}: ChatViewProps) {
  const [input, setInput] = useState("");
  const autoStartedRef = useRef(false);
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

  const hasPersistedAssistant = useMemo(
    () => initialMessages.some((message) => message.role === "assistant"),
    [initialMessages],
  );

  const { messages, sendMessage, regenerate, status, error } = useChat({
    transport: new DefaultChatTransport({ api }),
    messages: messagesFromDb,
  });

  const isBusy = status === "submitted" || status === "streaming";
  const isWaitingForFirstToken =
    status === "submitted" &&
    messages.length > 0 &&
    messages[messages.length - 1]?.role === "user";

  const hasAssistantText = useMemo(
    () =>
      messages.some(
        (message) =>
          message.role === "assistant" &&
          message.parts.some((part) => part.type === "text" && part.text.trim().length > 0),
      ),
    [messages],
  );

  useEffect(() => {
    if (!autoStartedRef.current && !hasPersistedAssistant && !isBusy) {
      const lastMessage = messages[messages.length - 1];

      if (lastMessage?.role === "user") {
        autoStartedRef.current = true;
        void regenerate();
      }
    }
  }, [hasPersistedAssistant, isBusy, messages, regenerate]);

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
    <div className="relative flex min-h-[calc(100vh-92px)] flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 pb-44 pt-4">
        {sources.length > 0 ? <SourceStrip sources={sources} /> : null}

        <div className="flex flex-1 flex-col gap-7">
          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))}

          {isWaitingForFirstToken ? <ThinkingIndicator /> : null}

          {error ? <p className="text-sm text-[#ffb4a8]">{error.message}</p> : null}
        </div>

        <div ref={scrollEndRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-5 pb-8"
      >
        <div className="pointer-events-auto mx-auto w-full max-w-3xl">
          <div className="flex min-h-20 items-end gap-3 rounded-[28px] border border-white/10 bg-[#242424] px-5 py-4 shadow-2xl">
            <button
              type="button"
              aria-label="Add context"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-white/60 transition hover:bg-white/8 hover:text-white"
            >
              <Plus className="size-5" />
            </button>
            <label htmlFor="contextly-chat-input" className="sr-only">
              Ask Contextly
            </label>
            <textarea
              id="contextly-chat-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              rows={1}
              placeholder={isBusy ? "Contextly is thinking..." : "Reply to Contextly"}
              className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2 text-lg leading-7 text-white outline-none placeholder:text-white/45"
            />
            <button
              type="submit"
              disabled={isBusy || input.trim().length === 0}
              aria-label="Send message"
              className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-black transition hover:bg-[#eee] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowUp className="size-5" />
            </button>
          </div>
        </div>
      </form>

      <FloatingContinueCta
        sessionId={sessionId}
        visible={sessionStatus === "brainstorming" && hasAssistantText && !isBusy}
      />
    </div>
  );
}

function ChatBubble({ message }: { message: UIMessage }) {
  const isUser = message.role === "user";
  const text = message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("\n")
    .trim();

  if (!text && !message.parts.some((part) => part.type.startsWith("tool-"))) {
    return null;
  }

  if (isUser) {
    return (
      <article className="flex justify-end">
        <div className="max-w-[78%] whitespace-pre-wrap rounded-[22px] bg-[#303030] px-5 py-3 text-base leading-7 text-white">
          {text}
        </div>
      </article>
    );
  }

  return (
    <article className="max-w-3xl">
      <div className="space-y-3 text-base leading-8 text-[#ece6dc]">
        {message.parts.map((part, index) => {
          if (part.type === "text") {
            return (
              <p key={`${message.id}-${index}`} className="whitespace-pre-wrap">
                {part.text}
                {/* streaming caret implied by progressive renders */}
              </p>
            );
          }

          if (part.type.startsWith("tool-")) {
            return (
              <p key={`${message.id}-${index}`} className="text-sm text-white/55">
                Updating context...
              </p>
            );
          }

          return null;
        })}
      </div>
    </article>
  );
}

function ThinkingIndicator() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 text-sm text-white/55"
    >
      <span className="inline-flex gap-1">
        <span className="size-1.5 animate-pulse rounded-full bg-white/55 [animation-delay:-0.3s]" />
        <span className="size-1.5 animate-pulse rounded-full bg-white/55 [animation-delay:-0.15s]" />
        <span className="size-1.5 animate-pulse rounded-full bg-white/55" />
      </span>
      Thinking
    </div>
  );
}

function SourceStrip({ sources }: { sources: SourcePreview[] }) {
  return (
    <div className="mb-8 flex flex-wrap gap-2">
      {sources.map((source) => {
        const Icon = source.modality === "image" ? FileImage : FileText;

        return (
          <div
            key={source.id}
            className="inline-flex max-w-[260px] items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-white/70"
          >
            <Icon className="size-4 shrink-0" />
            <span className="truncate">{source.file_name ?? source.title}</span>
          </div>
        );
      })}
    </div>
  );
}
