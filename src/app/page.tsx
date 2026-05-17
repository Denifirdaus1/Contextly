import {
  Boxes,
  ChevronDown,
  Clock3,
  LayoutDashboard,
  Library,
  LogOut,
  PanelLeft,
  PenLine,
  Search,
  Settings2,
  Sparkles,
  Target,
} from "lucide-react";

import { ChatView } from "@/features/session/chat-view";
import { HomeComposer } from "@/features/session/home-composer";
import { getCurrentAppUser } from "@/server/auth/current-app-user";
import { getSessionWorkspace } from "@/server/sessions/queries";

const navItems = [
  { icon: PenLine, label: "New practice" },
  { icon: Target, label: "Focus" },
  { icon: Clock3, label: "Reviews" },
  { icon: Search, label: "Search" },
  { icon: Library, label: "Library" },
  { icon: LayoutDashboard, label: "Dashboard" },
];

type HomePageProps = {
  searchParams: Promise<{ session?: string }>;
};

export default async function Home({ searchParams }: HomePageProps) {
  const [appUser, params] = await Promise.all([getCurrentAppUser(), searchParams]);
  const initials = getUserInitials(appUser.display_name, appUser.email);
  const sessionId = params.session?.trim() || null;
  const workspace = sessionId ? await loadWorkspaceSafely(sessionId) : null;

  return (
    <main className="min-h-screen bg-[#161616] text-[#f4f0ea]">
      <div className="grid min-h-screen grid-cols-[80px_minmax(0,1fr)]">
        <aside className="flex flex-col items-center justify-between border-r border-white/6 bg-[#1f1f1f] py-7">
          <div className="grid gap-5">
            <div aria-hidden="true" className="grid size-11 place-items-center rounded-xl text-[#d9d4cc]">
              <PanelLeft className="size-6" />
            </div>

            <nav className="grid gap-2">
              {navItems.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    aria-label={item.label}
                    className={
                      index === 0
                        ? "grid size-11 place-items-center rounded-xl bg-white/10 text-white"
                        : "grid size-11 place-items-center rounded-xl text-[#beb8ae]"
                    }
                  >
                    <Icon className="size-5" />
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="grid gap-3">
            <div aria-hidden="true" className="grid size-11 place-items-center rounded-xl text-[#beb8ae]">
              <Boxes className="size-5" />
            </div>
            <div aria-hidden="true" className="grid size-11 place-items-center rounded-xl text-[#beb8ae]">
              <Settings2 className="size-5" />
            </div>
          </div>
        </aside>

        <section className="flex min-w-0 flex-col">
          <header className="flex items-center justify-between px-8 py-6">
            <div className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xl font-semibold text-[#f8f3ea]">
              Contextly
              <ChevronDown className="size-4 text-[#9d978f]" />
            </div>

            <div className="flex items-center gap-3">
              {workspace ? (
                <div className="hidden max-w-[260px] truncate rounded-full border border-white/10 px-4 py-2 text-sm text-[#aaa49b] sm:block">
                  {workspace.session.title}
                </div>
              ) : (
                <div className="hidden rounded-full border border-white/10 px-4 py-2 text-sm text-[#aaa49b] sm:block">
                  Session workspace
                </div>
              )}
              <form action="/auth/sign-out" method="post">
                <button
                  type="submit"
                  aria-label="Sign out"
                  className="grid size-11 place-items-center rounded-full border border-white/10 text-[#beb8ae] transition hover:bg-white/8"
                >
                  <LogOut className="size-4" />
                </button>
              </form>
              <div
                title={appUser.email}
                className="grid size-11 place-items-center rounded-full bg-[#a8897b] text-sm font-semibold uppercase text-white"
              >
                {initials}
              </div>
            </div>
          </header>

          {workspace ? (
            <ChatView
              sessionId={workspace.session.id}
              initialMessages={workspace.messages}
              sessionStatus={workspace.session.status}
              sources={workspace.sources}
            />
          ) : (
            <div className="flex flex-1 items-center justify-center px-6 pb-16 pt-8">
              <section className="w-full max-w-6xl">
                <div className="mb-12 text-center">
                  <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.04] px-4 py-2 text-sm text-[#aaa49b]">
                    <Sparkles className="size-4 text-[#e7d6a9]" />
                    Context-first language practice
                  </div>
                  <h1 className="text-5xl font-semibold leading-tight tracking-normal text-[#eee9df] md:text-6xl">
                    What do you want to practice?
                  </h1>
                </div>

                <HomeComposer />
              </section>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

async function loadWorkspaceSafely(sessionId: string) {
  try {
    return await getSessionWorkspace(sessionId);
  } catch {
    return null;
  }
}

function getUserInitials(displayName: string, email: string) {
  const source = displayName.trim() || email;
  const initials = source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return initials || "C";
}
