import { ShareActions } from "@/components/ShareActions";
import { decodeSharePayload } from "@/lib/utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Home, Sparkles } from "lucide-react";

interface SharePayload {
  title: string;
  content: string;
  metadata?: Record<string, unknown>;
}

export default function SharePage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  const token = searchParams.token;

  if (!token) {
    notFound();
  }

  const payload = decodeSharePayload<SharePayload>(token);

  if (!payload) {
    notFound();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col gap-10 px-6 py-16 text-white">
      <header className="flex flex-col gap-3 text-center">
        <div className="flex items-center justify-center gap-3 text-sm text-white/60">
          <Sparkles className="h-4 w-4 text-indigo-300" />
          Shared via PromptVerse AI
        </div>
        <h1 className="text-3xl font-semibold">{payload.title}</h1>
        {payload.metadata && (
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-white/50">
            {Object.entries(payload.metadata).map(([key, value]) => (
              <span key={key} className="rounded-full border border-white/10 bg-white/10 px-3 py-1">
                {key}: {String(value)}
              </span>
            ))}
          </div>
        )}
      </header>

      <article className="rounded-3xl border border-white/10 bg-white/10 p-8 text-sm leading-relaxed text-white/80">
        <pre className="whitespace-pre-wrap break-words text-left">
          {payload.content}
        </pre>
      </article>

      <ShareActions content={payload.content} token={token} />

      <footer className="flex flex-col items-center gap-3 text-xs text-white/40">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:border-white/30"
        >
          <Home className="h-4 w-4" />
          Open PromptVerse AI
        </Link>
        <p>No account required. PromptVerse AI never stores private data.</p>
      </footer>
    </div>
  );
}
