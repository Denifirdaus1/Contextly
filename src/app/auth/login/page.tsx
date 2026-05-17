import { LogIn } from "lucide-react";
import { redirect } from "next/navigation";

import { getCurrentAuthUser } from "@/server/auth/current-app-user";
import { normalizeNextPath } from "@/server/auth/redirects";

type LoginPageProps = {
  searchParams: Promise<{
    next?: string | string[];
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = normalizeNextPath(rawNext, "/");
  const authUser = await getCurrentAuthUser();

  if (authUser) {
    redirect(nextPath);
  }

  const googleHref = `/auth/sign-in/google?next=${encodeURIComponent(nextPath)}`;

  return (
    <main className="grid min-h-screen place-items-center bg-[#161616] px-6 text-[#f4f0ea]">
      <section className="w-full max-w-md rounded-lg border border-white/10 bg-[#242424] p-8 shadow-[0_28px_80px_rgba(0,0,0,0.35)]">
        <p className="text-sm font-medium text-[#bdb5aa]">Contextly</p>
        <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-normal text-[#f8f3ea]">
          Sign in to your learning workspace
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#aaa49b]">
          Continue with Google to keep sessions, materials, and practice history tied to your account.
        </p>
        <a
          href={googleHref}
          className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#d9d0c4] px-4 text-sm font-semibold text-[#1b1b1b] transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#8b8176]"
        >
          <LogIn className="size-4" />
          Continue with Google
        </a>
      </section>
    </main>
  );
}
