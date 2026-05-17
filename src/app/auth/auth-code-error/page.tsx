import { AlertTriangle } from "lucide-react";

export default function AuthCodeErrorPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#161616] px-6 text-[#f4f0ea]">
      <section className="w-full max-w-md rounded-lg border border-white/10 bg-[#242424] p-8">
        <div className="mb-5 grid size-11 place-items-center rounded-lg bg-[#3a2926] text-[#f1b4a2]">
          <AlertTriangle className="size-5" />
        </div>
        <h1 className="text-2xl font-semibold tracking-normal">Google sign-in failed</h1>
        <p className="mt-3 text-sm leading-6 text-[#bdb5aa]">
          The OAuth callback could not be completed. Check the Supabase Google provider and redirect URL settings.
        </p>
        <a
          href="/auth/login"
          className="mt-7 inline-flex h-11 items-center justify-center rounded-lg bg-[#d9d0c4] px-4 text-sm font-semibold text-[#1b1b1b] transition hover:bg-white"
        >
          Back to sign in
        </a>
      </section>
    </main>
  );
}
