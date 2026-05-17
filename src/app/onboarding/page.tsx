import { ArrowRight, LogOut, UserRound } from "lucide-react";
import Link from "next/link";

import { getCurrentAppUser } from "@/server/auth/current-app-user";

export default async function OnboardingPage() {
  const appUser = await getCurrentAppUser();

  return (
    <main className="min-h-screen bg-[#161616] px-6 py-10 text-[#f4f0ea]">
      <section className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-4xl flex-col justify-center">
        <div className="mb-6 grid size-12 place-items-center rounded-lg bg-white/8 text-[#e7d6a9]">
          <UserRound className="size-6" />
        </div>
        <p className="text-sm font-medium text-[#bdb5aa]">Google account connected</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-normal text-[#f8f3ea] md:text-5xl">
          Your Contextly workspace is ready.
        </h1>
        <dl className="mt-8 grid gap-3 text-sm text-[#bdb5aa]">
          <div>
            <dt className="text-[#817b73]">Name</dt>
            <dd className="mt-1 text-[#f4f0ea]">{appUser.display_name}</dd>
          </div>
          <div>
            <dt className="text-[#817b73]">Email</dt>
            <dd className="mt-1 text-[#f4f0ea]">{appUser.email}</dd>
          </div>
        </dl>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#d9d0c4] px-4 text-sm font-semibold text-[#1b1b1b] transition hover:bg-white"
          >
            Start a session
            <ArrowRight className="size-4" />
          </Link>
          <form action="/auth/sign-out" method="post">
            <button
              type="submit"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/10 px-4 text-sm font-semibold text-[#d8d1c7] transition hover:bg-white/8"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
