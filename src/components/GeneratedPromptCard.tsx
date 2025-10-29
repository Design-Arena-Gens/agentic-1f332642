"use client";

import { Copy, Download, Share2, Sparkles } from "lucide-react";
import { exportPromptToPDF } from "@/lib/export";

interface GeneratedPrompt {
  id: string;
  label: string;
  content: string;
}

interface GeneratedPromptCardProps {
  prompt: GeneratedPrompt;
  onCopy: (prompt: GeneratedPrompt) => void;
  onShare: (prompt: GeneratedPrompt) => void;
}

export function GeneratedPromptCard({ prompt, onCopy, onShare }: GeneratedPromptCardProps) {
  return (
    <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/10 p-6 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-semibold">{prompt.label}</h4>
        <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-3 py-1 text-xs font-medium">
          <Sparkles className="h-3 w-3" /> Generated
        </span>
      </div>
      <p className="mt-4 flex-1 whitespace-pre-wrap text-sm leading-relaxed text-white/80">
        {prompt.content}
      </p>

      <div className="mt-6 flex flex-wrap gap-3 text-sm text-white/80">
        <button
          onClick={() => onCopy(prompt)}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 hover:border-white/40"
        >
          <Copy className="h-4 w-4" /> Copy
        </button>
        <button
          onClick={async () => {
            await exportPromptToPDF(prompt.label, prompt.content);
          }}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 hover:border-white/40"
        >
          <Download className="h-4 w-4" /> Export PDF
        </button>
        <button
          onClick={() => onShare(prompt)}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 hover:border-white/40"
        >
          <Share2 className="h-4 w-4" /> Share
        </button>
      </div>
    </div>
  );
}
