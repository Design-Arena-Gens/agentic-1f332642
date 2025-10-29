"use client";

import { Copy } from "lucide-react";

interface ShareActionsProps {
  content: string;
  token: string;
}

export function ShareActions({ content, token }: ShareActionsProps) {
  async function copyPrompt() {
    await navigator.clipboard.writeText(content);
  }

  async function copyLink() {
    await navigator.clipboard.writeText(`${window.location.origin}/share?token=${token}`);
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-white/80">
      <button
        onClick={copyPrompt}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-5 py-2 transition hover:border-white/40"
      >
        <Copy className="h-4 w-4" /> Copy prompt
      </button>
      <button
        onClick={copyLink}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-5 py-2 transition hover:border-white/40"
      >
        <Copy className="h-4 w-4" /> Copy share link
      </button>
    </div>
  );
}
