import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { z } from "zod";

import { sessionAgentModel } from "@/ai/models";
import { buildContextlySessionAgentSystemPrompt } from "@/ai/prompts/contextly-session-agent-system";
import { estimateTextTokens } from "@/features/session/context-file-policy";
import { getCurrentAppUser } from "@/server/contextly-test-user/get-current-app-user";
import { logAppError } from "@/server/logging/error-log";
import { addContextToSession, getSessionAgentState } from "@/server/sessions/agent-tools";
import { getSupabaseAdmin } from "@/server/supabase/admin";

export const maxDuration = 60;

type RouteContext = {
  params: Promise<{
    sessionId: string;
  }>;
};

export async function POST(req: Request, context: RouteContext) {
  const { sessionId } = await context.params;
  const { messages }: { messages: UIMessage[] } = await req.json();
  const appUser = await getCurrentAppUser();
  const supabase = getSupabaseAdmin();

  try {
    const sessionResult = await supabase
      .from("learning_sessions")
      .select("id,title,target_language,native_language,learning_focus")
      .eq("id", sessionId)
      .eq("app_user_id", appUser.id)
      .single();

    if (sessionResult.error || !sessionResult.data) {
      await logAppError({
        appUserId: appUser.id,
        sessionId,
        source: "session_chat_route",
        message: "Session AI chat could not find a matching session for the current user.",
        error: sessionResult.error,
      });

      return Response.json({ error: "Session not found." }, { status: 404 });
    }

    const lastUserMessage = getLastUserMessage(messages);

    if (lastUserMessage?.text) {
      const existingMessageResult = isUuid(lastUserMessage.id)
        ? await supabase
            .from("chat_messages")
            .select("id")
            .eq("id", lastUserMessage.id)
            .eq("session_id", sessionId)
            .eq("app_user_id", appUser.id)
            .maybeSingle()
        : null;

      if (existingMessageResult?.error) {
        throw new Error(`Failed to check chat message persistence: ${existingMessageResult.error.message}`);
      }

      if (existingMessageResult?.data) {
        await supabase
          .from("learning_sessions")
          .update({ last_activity_at: new Date().toISOString() })
          .eq("id", sessionId)
          .eq("app_user_id", appUser.id);
      } else {
        const userMessageResult = await supabase.from("chat_messages").insert({
          app_user_id: appUser.id,
          session_id: sessionId,
          role: "user",
          content: lastUserMessage.text,
          parts: [{ type: "text", text: lastUserMessage.text }],
          token_estimate: estimateTextTokens(lastUserMessage.text),
          metadata: {
            source: "session_chat",
            client_message_id: lastUserMessage.id,
          },
        });

        if (userMessageResult.error) {
          throw new Error(`Failed to persist user chat message: ${userMessageResult.error.message}`);
        }
      }
    }

    let assistantText = "";

    const result = streamText({
      model: sessionAgentModel,
      system: buildContextlySessionAgentSystemPrompt({
        sessionTitle: sessionResult.data.title,
        targetLanguage: sessionResult.data.target_language,
        nativeLanguage: sessionResult.data.native_language,
        learningFocus: sessionResult.data.learning_focus ?? [],
      }),
      messages: await convertToModelMessages(messages),
      providerOptions: {
        openai: {
          reasoningEffort: "medium",
          textVerbosity: "medium",
        },
      },
      stopWhen: stepCountIs(4),
      tools: {
        getSessionState: tool({
          description:
            "Read the current Contextly session state: sources, chunks, vocabulary, grammar, practice, review, weaknesses, and extraction jobs.",
          inputSchema: z.object({}),
          execute: async () => getSessionAgentState(sessionId, appUser.id),
        }),
        addContext: tool({
          description:
            "Add new user-provided learning context to the session knowledge folder. Use this only when the user provides actual notes/material.",
          inputSchema: z.object({
            title: z.string().min(1),
            content: z.string().min(1),
            detectedLanguage: z.string().nullable(),
          }),
          execute: async ({ title, content, detectedLanguage }) =>
            addContextToSession({
              sessionId,
              appUserId: appUser.id,
              title,
              content,
              detectedLanguage,
            }),
        }),
      },
      onChunk: ({ chunk }) => {
        if (chunk.type === "text-delta") {
          assistantText += chunk.text;
        }
      },
      onFinish: async () => {
        const content = assistantText.trim();
        if (!content) {
          return;
        }

        const assistantMessageResult = await supabase.from("chat_messages").insert({
          app_user_id: appUser.id,
          session_id: sessionId,
          role: "assistant",
          content,
          parts: [{ type: "text", text: content }],
          token_estimate: estimateTextTokens(content),
          metadata: {
            source: "session_chat",
            model: process.env.CONTEXTLY_SESSION_AGENT_MODEL || "gpt-5.5",
            reasoning_effort: "medium",
          },
        });

        if (assistantMessageResult.error) {
          await logAppError({
            appUserId: appUser.id,
            sessionId,
            source: "session_chat_route",
            message: "Failed to persist assistant chat message.",
            error: assistantMessageResult.error,
          });
        }
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    await logAppError({
      appUserId: appUser.id,
      sessionId,
      source: "session_chat_route",
      message: "Session AI chat failed.",
      error,
    });

    return Response.json({ error: "Session AI chat failed." }, { status: 500 });
  }
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function getLastUserMessage(messages: UIMessage[]) {
  const lastUser = [...messages].reverse().find((message) => message.role === "user");

  if (!lastUser) {
    return null;
  }

  const text = lastUser.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("\n")
    .trim();

  return {
    id: lastUser.id,
    text,
  };
}
