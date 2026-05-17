"use client";

import { useEffect, useState, useTransition } from "react";
import { LayoutDashboard, LoaderCircle } from "lucide-react";

import { continueToDashboardAction } from "@/features/extraction/actions";

type FloatingContinueCtaProps = {
  sessionId: string;
  visible: boolean;
};

export function FloatingContinueCta({ sessionId, visible }: FloatingContinueCtaProps) {
  const [isPending, startTransition] = useTransition();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (visible) {
      const id = window.requestAnimationFrame(() => setMounted(true));
      return () => window.cancelAnimationFrame(id);
    }

    setMounted(false);
    return undefined;
  }, [visible]);

  if (!visible) {
    return null;
  }

  function handleClick() {
    if (isPending) {
      return;
    }

    const formData = new FormData();
    formData.set("sessionId", sessionId);

    startTransition(async () => {
      await continueToDashboardAction(formData);
    });
  }

  return (
    <div
      className={
        "pointer-events-none fixed bottom-32 right-8 z-30 transition-all duration-200 " +
        (mounted ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0")
      }
    >
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="pointer-events-auto inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black shadow-lg shadow-black/30 transition hover:bg-[#eeeeee] disabled:cursor-wait disabled:opacity-70"
      >
        {isPending ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <LayoutDashboard className="size-4" />
        )}
        Continue to dashboard
      </button>
    </div>
  );
}
