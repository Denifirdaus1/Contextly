import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, ArrowLeft, BookOpenText, Gauge, Layers3, ListChecks, MessageSquare } from "lucide-react";

import { DashboardExtractionRunner } from "@/features/extraction/dashboard-extraction-runner";
import { AiSidepanelChat } from "@/features/session/ai-sidepanel-chat";
import { getSessionWorkspace } from "@/server/sessions/queries";

type SessionPageProps = {
  params: Promise<{
    sessionId: string;
  }>;
};

type Workspace = Awaited<ReturnType<typeof getSessionWorkspace>>;

type WorkspaceResult =
  | {
      ok: true;
      workspace: Workspace;
    }
  | {
      ok: false;
      message: string;
    };

export default async function SessionPage({ params }: SessionPageProps) {
  const { sessionId } = await params;
  const result = await loadSessionPageData(sessionId);

  if (!result.ok) {
    return <SessionError message={result.message} />;
  }

  const { workspace } = result;
  const latestJob = workspace.jobs[0];

  return (
    <main className="min-h-screen bg-[#f7f7f4] text-[#1c1d1a]">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d8d8d0] pb-4">
          <div>
            <Link href="/" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-[#53685c]">
              <ArrowLeft className="size-4" />
              New session
            </Link>
            <h1 className="text-3xl font-semibold">{workspace.session.title}</h1>
            <p className="mt-2 text-sm text-[#62665f]">
              {workspace.session.status} - {workspace.session.target_language ?? "Language pending"}
            </p>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(320px,3fr)]">
          <section className="grid gap-4">
            {workspace.session.status === "extracting" ? (
              <DashboardExtractionRunner sessionId={workspace.session.id} />
            ) : workspace.session.status === "brainstorming" ? (
              <BrainstormingPlaceholder sessionId={workspace.session.id} latestJobStatus={latestJob?.status ?? null} />
            ) : (
              <DashboardContent workspace={workspace} latestJob={latestJob} />
            )}
          </section>

          <aside className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-hidden">
            <AiSidepanelChat
              sessionId={workspace.session.id}
              initialMessages={workspace.messages}
              sessionStatus={workspace.session.status}
            />
          </aside>
        </div>
      </section>
    </main>
  );
}

async function loadSessionPageData(sessionId: string): Promise<WorkspaceResult> {
  try {
    return {
      ok: true,
      workspace: await getSessionWorkspace(sessionId),
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Unknown session loading error.",
    };
  }
}

function SessionError({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-[#f7f7f4] p-6 text-[#1c1d1a]">
      <section className="mx-auto max-w-3xl rounded-lg border border-[#d8d8d0] bg-white p-6 shadow-sm">
        <Link href="/" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#53685c]">
          <ArrowLeft className="size-4" />
          Back
        </Link>
        <h1 className="text-2xl font-semibold">Session could not load</h1>
        <p className="mt-3 text-sm leading-6 text-[#62665f]">{message}</p>
      </section>
    </main>
  );
}

function formatSourceDetail(source: Workspace["sources"][number]) {
  const parts = [
    source.source_type,
    source.modality ?? null,
    source.detected_language ?? "language pending",
    typeof source.token_estimate === "number" ? `${source.token_estimate.toLocaleString()} est. tokens` : null,
    typeof source.file_size_bytes === "number" ? formatBytes(source.file_size_bytes) : null,
  ].filter(Boolean);

  return parts.join(" - ");
}

function formatErrorLogDetail(log: Workspace["errorLogs"][number]) {
  const metadata = log.metadata as { component?: string; error?: { message?: string } } | null;
  const details = [metadata?.component, metadata?.error?.message, new Date(log.created_at).toLocaleString()].filter(Boolean);

  return details.join(" - ");
}

function formatBytes(bytes: number) {
  if (bytes < 1_000_000) {
    return `${Math.max(1, Math.round(bytes / 1_000))} KB`;
  }

  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

function DashboardContent({ workspace, latestJob }: { workspace: Workspace; latestJob: Workspace["jobs"][number] | undefined }) {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Metric title="Sources" value={workspace.sources.length} icon={<Layers3 className="size-5" />} />
        <Metric title="Chunks" value={workspace.chunks.length} icon={<BookOpenText className="size-5" />} />
        <Metric title="Practice Items" value={workspace.practiceItems.length} icon={<ListChecks className="size-5" />} />
        <Metric title="Context Tokens" value={workspace.session.context_token_estimate ?? 0} icon={<Gauge className="size-5" />} />
        <Metric title="Weaknesses" value={workspace.weaknesses.length} icon={<AlertTriangle className="size-5" />} />
      </div>

      <div className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">AI context analysis</h2>
        <p className="mt-2 text-sm leading-6 text-[#62665f]">
          Contextly has generated the dashboard from your saved sources and brainstorming thread.
        </p>
        {latestJob ? (
          <p className="mt-2 text-sm text-[#53685c]">
            Latest analysis: {latestJob.status}
            {latestJob.error_message ? ` - ${latestJob.error_message}` : ""}
          </p>
        ) : null}
      </div>

      <div className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Initial context</h2>
        <p className="whitespace-pre-wrap text-sm leading-7 text-[#4e524c]">
          {workspace.session.initial_prompt ?? "No initial prompt stored."}
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Knowledge Folder">
          {workspace.sources.length === 0 ? (
            <EmptyLine text="No source documents yet." />
          ) : (
            workspace.sources.map((source) => <Row key={source.id} label={source.title} detail={formatSourceDetail(source)} />)
          )}
        </Panel>

        <Panel title="Extracted Vocabulary">
          {workspace.vocabulary.length === 0 ? (
            <EmptyLine text="Extraction has not produced vocabulary yet." />
          ) : (
            workspace.vocabulary.map((item) => (
              <Row key={item.id} label={item.term} detail={item.translation ?? item.part_of_speech ?? "No translation"} />
            ))
          )}
        </Panel>

        <Panel title="Grammar Patterns">
          {workspace.grammar.length === 0 ? (
            <EmptyLine text="Extraction has not produced grammar patterns yet." />
          ) : (
            workspace.grammar.map((item) => (
              <Row key={item.id} label={item.title} detail={item.pattern ?? item.difficulty ?? "No pattern"} />
            ))
          )}
        </Panel>

        <Panel title="Review Queue">
          {workspace.reviewQueue.length === 0 ? (
            <EmptyLine text="No review items scheduled yet." />
          ) : (
            workspace.reviewQueue.map((item) => <Row key={item.id} label={item.status} detail={`priority ${item.priority}`} />)
          )}
        </Panel>

        <Panel title="Error Logs">
          {workspace.errorLogs.length === 0 ? (
            <EmptyLine text="No session errors logged." />
          ) : (
            workspace.errorLogs.map((item) => (
              <Row key={item.id} label={item.content} detail={formatErrorLogDetail(item)} />
            ))
          )}
        </Panel>
      </div>
    </>
  );
}

function BrainstormingPlaceholder({ sessionId, latestJobStatus }: { sessionId: string; latestJobStatus: string | null }) {
  return (
    <section className="rounded-lg border border-[#d8d8d0] bg-white p-6 shadow-sm">
      <div className="mb-4 text-[#53685c]">
        <MessageSquare className="size-6" />
      </div>
      <h2 className="text-xl font-semibold">Brainstorming is still active</h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#62665f]">
        The dashboard has not been generated yet. Continue the chat until the learning direction feels right, then use
        Continue to dashboard from the chat response.
      </p>
      {latestJobStatus ? <p className="mt-3 text-sm text-[#53685c]">Latest job: {latestJobStatus}</p> : null}
      <Link
        href={`/sessions/${sessionId}/chat`}
        className="mt-5 inline-flex h-11 items-center rounded-md bg-[#2f4f43] px-4 text-sm font-semibold text-white transition hover:bg-[#243d34]"
      >
        Back to chat
      </Link>
    </section>
  );
}

function Metric({ title, value, icon }: { title: string; value: number; icon: ReactNode }) {
  return (
    <div className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm">
      <div className="mb-3 text-[#53685c]">{icon}</div>
      <p className="text-sm font-medium text-[#62665f]">{title}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <div className="grid gap-3">{children}</div>
    </div>
  );
}

function Row({ label, detail }: { label: string; detail: string }) {
  return (
    <div className="rounded-md border border-[#e2e2db] bg-[#fbfbf8] p-3">
      <p className="font-medium text-[#30342f]">{label}</p>
      <p className="mt-1 text-sm text-[#62665f]">{detail}</p>
    </div>
  );
}

function EmptyLine({ text }: { text: string }) {
  return <p className="rounded-md border border-dashed border-[#d6d8d1] p-3 text-sm text-[#62665f]">{text}</p>;
}
