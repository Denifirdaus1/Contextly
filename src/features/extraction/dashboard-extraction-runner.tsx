"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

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
          throw new Error(body?.error ?? "Could not finish loading the dashboard.");
        }

        router.refresh();
      } catch (caught) {
        if (controller.signal.aborted) {
          return;
        }

        setError(caught instanceof Error ? caught.message : "Could not finish loading the dashboard.");
      }
    }

    void generateDashboard();

    return () => {
      controller.abort();
    };
  }, [router, sessionId]);

  if (!error) {
    return null;
  }

  return (
    <div
      role="alert"
      className="rounded-lg border border-[#f3c2c2] bg-[#fdf2f2] p-4 text-sm leading-6 text-[#9b2c2c]"
    >
      {error}
    </div>
  );
}
