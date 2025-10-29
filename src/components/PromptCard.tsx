"use client";

import { Collection, PromptTemplate } from "@/types/prompt";
import { cn, truncate } from "@/lib/utils";
import {
  BookmarkPlus,
  Copy,
  Download,
  FolderPlus,
  Share2,
  Sparkles,
  Star,
} from "lucide-react";
import { useState } from "react";

interface PromptCardProps {
  prompt: PromptTemplate;
  isFavorite: boolean;
  onToggleFavorite: (prompt: PromptTemplate) => void;
  onCopy: (prompt: PromptTemplate) => void;
  onExport: (prompt: PromptTemplate) => void;
  onShare: (prompt: PromptTemplate) => void;
  collections?: Collection[];
  onAddToCollection?: (collectionId: string, promptId: string) => void;
}

export function PromptCard({
  prompt,
  isFavorite,
  onToggleFavorite,
  onCopy,
  onExport,
  onShare,
  collections = [],
  onAddToCollection,
}: PromptCardProps) {
  const [showCollections, setShowCollections] = useState(false);

  return (
    <article className="group relative flex h-full flex-col rounded-3xl border border-white/10 bg-white/10 p-6 text-white shadow-[0_20px_60px_-30px_rgba(59,130,246,0.6)] transition-all hover:-translate-y-1 hover:border-white/30 hover:shadow-[0_30px_80px_-40px_rgba(168,85,247,0.8)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-white/50">
            {prompt.industry} · {prompt.category}
          </p>
          <h3 className="mt-1 text-lg font-semibold text-white">
            {prompt.title}
          </h3>
        </div>
        <span className="rounded-xl bg-white/10 px-3 py-1 text-xs text-white/70">
          {prompt.goal}
        </span>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-white/70">
        {truncate(prompt.content, 220)}
      </p>

      <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/60">
        <span className="rounded-full bg-white/5 px-3 py-1">
          {prompt.role}
        </span>
        <span className="rounded-full bg-white/5 px-3 py-1">
          Tone: {prompt.tone}
        </span>
        <span className="rounded-full bg-white/5 px-3 py-1">
          {prompt.modelPreference}
        </span>
        {prompt.premium && (
          <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-pink-500 px-3 py-1 text-amber-50">
            <Sparkles className="h-3 w-3" /> Premium tier
          </span>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-medium text-white/80">
        <button
          onClick={() => onToggleFavorite(prompt)}
          className={cn(
            "flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 transition-all hover:border-white/40",
            isFavorite ? "bg-white/20 text-amber-200" : "bg-white/5"
          )}
        >
          {isFavorite ? (
            <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
          ) : (
            <BookmarkPlus className="h-4 w-4" />
          )}
          {isFavorite ? "Favorited" : "Favorite"}
        </button>

        <button
          onClick={() => onCopy(prompt)}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 transition hover:border-white/40"
        >
          <Copy className="h-4 w-4" /> Copy
        </button>

        <button
          onClick={() => onExport(prompt)}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 transition hover:border-white/40"
        >
          <Download className="h-4 w-4" /> Export PDF
        </button>

        <button
          onClick={() => onShare(prompt)}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 transition hover:border-white/40"
        >
          <Share2 className="h-4 w-4" /> Share
        </button>

        {onAddToCollection && collections.length > 0 && (
          <div className="relative">
            <button
              onClick={() => setShowCollections((prev) => !prev)}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 transition hover:border-white/40"
            >
              <FolderPlus className="h-4 w-4" /> Collections
            </button>
            {showCollections && (
              <div className="absolute left-0 top-11 z-10 w-48 rounded-2xl border border-white/10 bg-slate-900/95 p-2 shadow-xl">
                <p className="px-3 pb-2 text-xs uppercase tracking-wide text-white/40">
                  Add to collection
                </p>
                <ul className="space-y-1 text-sm text-white/80">
                  {collections.map((collection) => (
                    <li key={collection.id}>
                      <button
                        onClick={() => {
                          onAddToCollection(collection.id, prompt.id);
                          setShowCollections(false);
                        }}
                        className="w-full rounded-xl px-3 py-2 text-left hover:bg-white/10"
                      >
                        {collection.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
