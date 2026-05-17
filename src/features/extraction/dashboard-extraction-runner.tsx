"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

type DashboardExtractionRunnerProps = {
  sessionId: string;
};

export function DashboardExtractionRunner({ sessionId }: DashboardExtractionRunnerProps) {
  const router = useRouter();
  const startedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (startedRef.current) {
      return;
    }

    startedRef.current = true;
    const controller = new AbortController();

    async function generateDashboard() {
      try {
        const response = await fetch(`/api/sessions/${sessionId}/extract`, {
          method: "POST",
          signal: controller.signal,
        });

        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? "Dashboard generation failed.");
        }

        router.refresh();
      } catch (caught) {
        if (controller.signal.aborted) {
          return;
        }

        setError(caught instanceof Error ? caught.message : "Dashboard generation failed.");
      }
    }

    void generateDashboard();

    return () => {
      controller.abort();
    };
  }, [router, sessionId]);

  return (
    <section className="grid gap-5">
      <div className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3 text-[#53685c]">
          <LoaderCircle className="size-5 animate-spin" />
          <p className="text-sm font-semibold">Generating dashboard from your session context</p>
        </div>
        {error ? (
          <p className="mt-3 text-sm leading-6 text-[#9b2c2c]">{error}</p>
        ) : (
          <p className="mt-3 text-sm leading-6 text-[#62665f]">
            Contextly is reading the saved context, chat notes, and uploaded files before building practice material.
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SkeletonBlock />
        <SkeletonBlock />
        <SkeletonBlock />
        <SkeletonBlock />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <SkeletonPanel />
        <SkeletonPanel />
        <SkeletonPanel />
        <SkeletonPanel />
      </div>
    </section>
  );
}

function SkeletonBlock() {
  return (
    <div className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm">
      <div className="h-4 w-20 animate-pulse rounded bg-[#e2e2db]" />
      <div className="mt-5 h-8 w-14 animate-pulse rounded bg-[#d6d8d1]" />
    </div>
  );
}

function SkeletonPanel() {
  return (
    <div className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm">
      <div className="h-5 w-32 animate-pulse rounded bg-[#d6d8d1]" />
      <div className="mt-5 grid gap-3">
        <div className="h-14 animate-pulse rounded bg-[#eeeeea]" />
        <div className="h-14 animate-pulse rounded bg-[#eeeeea]" />
        <div className="h-14 animate-pulse rounded bg-[#eeeeea]" />
      </div>
    </div>
  );
}
