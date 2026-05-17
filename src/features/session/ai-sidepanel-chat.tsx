"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, FileImage, FileText, LayoutDashboard, LoaderCircle, Plus, Sparkles } from "lucide-react";

import { continueToDashboardAction } from "@/features/extraction/actions";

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

type AiSidepanelChatProps = {
  sessionId: string;
  initialMessages: PersistedMessage[];
  sessionStatus?: string;
  sources?: SourcePreview[];
  variant?: "sidepanel" | "full";
  autoReply?: boolean;
  showContinueToDashboard?: boolean;
};

export function AiSidepanelChat({
  sessionId,
  initialMessages,
  sessionStatus = "ready",
  sources = [],
  variant = "sidepanel",
  autoReply = false,
  showContinueToDashboard = false,
}: AiSidepanelChatProps) {
  const [input, setInput] = useState("");
  const autoStartedRef = useRef(false);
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
  const latestAssistantId = [...messages].reverse().find((message) => message.role === "assistant")?.id;

  useEffect(() => {
    if (!autoReply || autoStartedRef.current || hasPersistedAssistant || isBusy) {
      return;
    }

    const lastMessage = messages[messages.length - 1];

    if (lastMessage?.role !== "user") {
      return;
    }

    autoStartedRef.current = true;
    void regenerate();
  }, [autoReply, hasPersistedAssistant, isBusy, messages, regenerate]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();

    if (!text || isBusy) {
      return;
    }

    sendMessage({ text });
    setInput("");
  }

  if (variant === "full") {
    return (
      <div className="flex min-h-screen flex-col bg-black text-white">
        <header className="flex items-center justify-between px-7 py-5">
          <div className="inline-flex items-center gap-2 text-xl font-semibold">
            Contextly
            <span className="text-sm font-normal text-white/45">Brainstorming</span>
          </div>
          <div className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-white/55">
            {sessionStatus}
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pb-40 pt-10">
          {sources.length > 0 ? <SourceStrip sources={sources} /> : null}

          <div className="flex flex-1 flex-col gap-8">
            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message}
                variant="full"
                showContinue={
                  showContinueToDashboard &&
                  sessionStatus === "brainstorming" &&
                  message.id === latestAssistantId &&
                  !isBusy
                }
                sessionId={sessionId}
              />
            ))}

            {isBusy ? (
              <div className="max-w-3xl text-sm text-white/45">
                <LoaderCircle className="mr-2 inline size-4 animate-spin" />
                Thinking
              </div>
            ) : null}

            {error ? <p className="text-sm text-[#ffb4a8]">{error.message}</p> : null}
          </div>
        </main>

        <form
          onSubmit={handleSubmit}
          className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-5xl px-5 pb-8"
        >
          <div className="flex min-h-20 items-end gap-3 rounded-[28px] border border-white/10 bg-[#242424] px-5 py-4 shadow-2xl">
            <button
              type="button"
              aria-label="Add context"
              className="grid size-10 shrink-0 place-items-center rounded-full text-white/60 transition hover:bg-white/8 hover:text-white"
            >
              <Plus className="size-5" />
            </button>
            <label htmlFor="contextly-brainstorm-input" className="sr-only">
              Ask Contextly
            </label>
            <textarea
              id="contextly-brainstorm-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              rows={1}
              placeholder="Ask anything"
              className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2 text-lg leading-7 text-white outline-none placeholder:text-white/45"
            />
            <button
              type="submit"
              disabled={isBusy}
              aria-label="Send message"
              className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-black transition hover:bg-[#eee] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowUp className="size-5" />
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex min-h-[620px] flex-col">
      <div className="mb-4 flex items-center gap-2 text-[#53685c]">
        <Sparkles className="size-5" />
        <h2 className="font-semibold">AI Session Chat</h2>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <p className="text-sm leading-6 text-[#62665f]">
            Continue the same brainstorming thread while you inspect the generated dashboard.
          </p>
        ) : (
          messages.map((message) => (
            <ChatBubble key={message.id} message={message} variant="sidepanel" sessionId={sessionId} />
          ))
        )}
        {error ? <p className="text-sm text-[#9b2c2c]">{error.message}</p> : null}
      </div>

      <form className="mt-4 flex items-end gap-2 border-t border-[#e2e2db] pt-4" onSubmit={handleSubmit}>
        <label htmlFor="session-agent-input" className="sr-only">
          Ask Contextly
        </label>
        <textarea
          id="session-agent-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          rows={3}
          placeholder="Ask about this dashboard..."
          className="min-h-20 flex-1 resize-none rounded-md border border-[#d3d6ce] bg-[#fbfbf8] p-3 text-sm leading-6 outline-none transition focus:border-[#748c74]"
        />
        <button
          type="submit"
          disabled={isBusy}
          aria-label="Send message"
          className="grid size-11 cursor-pointer place-items-center rounded-full bg-[#2f4f43] text-white transition hover:bg-[#243d34] focus:outline-none focus:ring-2 focus:ring-[#748c74] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ArrowUp className="size-4" />
        </button>
      </form>
    </div>
  );
}

function ChatBubble({
  message,
  variant,
  showContinue = false,
  sessionId,
}: {
  message: UIMessage;
  variant: "full" | "sidepanel";
  showContinue?: boolean;
  sessionId: string;
}) {
  const isUser = message.role === "user";

  if (variant === "full") {
    return (
      <article className={isUser ? "flex justify-end" : "max-w-3xl"}>
        <div
          className={
            isUser
              ? "max-w-[76%] rounded-[22px] bg-[#303030] px-5 py-3 text-lg leading-7 text-white"
              : "text-lg leading-8 text-white"
          }
        >
          <MessageParts message={message} toolText="Updating context..." />
          {!isUser && showContinue ? <ContinueToDashboardForm sessionId={sessionId} /> : null}
        </div>
      </article>
    );
  }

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
        <MessageParts message={message} toolText="Updating session..." />
      </div>
    </article>
  );
}

function MessageParts({ message, toolText }: { message: UIMessage; toolText: string }) {
  return (
    <>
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
              {toolText}
            </p>
          );
        }

        return null;
      })}
    </>
  );
}

function SourceStrip({ sources }: { sources: SourcePreview[] }) {
  return (
    <div className="mb-10 flex flex-wrap gap-2">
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

function ContinueToDashboardForm({ sessionId }: { sessionId: string }) {
  return (
    <form action={continueToDashboardAction} className="mt-6">
      <input type="hidden" name="sessionId" value={sessionId} />
      <ContinueToDashboardButton />
    </form>
  );
}

function ContinueToDashboardButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition hover:bg-[#eeeeee] disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : <LayoutDashboard className="size-4" />}
      Continue to dashboard
    </button>
  );
}
