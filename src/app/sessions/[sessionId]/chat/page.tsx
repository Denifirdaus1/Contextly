import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AiSidepanelChat } from "@/features/session/ai-sidepanel-chat";
import { getSessionWorkspace } from "@/server/sessions/queries";

type SessionChatPageProps = {
  params: Promise<{
    sessionId: string;
  }>;
};

export default async function SessionChatPage({ params }: SessionChatPageProps) {
  const { sessionId } = await params;
  const workspace = await getSessionWorkspace(sessionId);

  return (
    <main className="min-h-screen bg-black">
      <Link
        href="/"
        className="fixed left-6 top-6 z-10 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium text-white/65 transition hover:bg-white/10 hover:text-white"
      >
        <ArrowLeft className="size-4" />
        New session
      </Link>
      <AiSidepanelChat
        sessionId={workspace.session.id}
        initialMessages={workspace.messages}
        sessionStatus={workspace.session.status}
        sources={workspace.sources}
        variant="full"
        autoReply={workspace.session.status === "brainstorming"}
        showContinueToDashboard
      />
    </main>
  );
}
