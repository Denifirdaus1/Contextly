import { redirect } from "next/navigation";

type SessionChatPageProps = {
  params: Promise<{
    sessionId: string;
  }>;
};

export default async function SessionChatPage({ params }: SessionChatPageProps) {
  const { sessionId } = await params;
  redirect(`/?session=${encodeURIComponent(sessionId)}`);
}
