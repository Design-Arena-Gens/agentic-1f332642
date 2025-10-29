"use client";

import { cn } from "@/lib/utils";
import { usePromptStore } from "@/store/usePromptStore";
import {
  Bookmark,
  Gauge,
  Gem,
  LibraryBig,
  Rocket,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useMemo } from "react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: Sparkles },
  { id: "library", label: "Prompt Library", icon: LibraryBig },
  { id: "builder", label: "Prompt Builder", icon: Wand2 },
  { id: "analyzer", label: "Prompt Analyzer", icon: Gauge },
  { id: "favorites", label: "Favorites", icon: Bookmark },
  { id: "pricing", label: "Plans", icon: Gem },
];

const PLAN_BADGE: Record<string, string> = {
  free: "Free",
  pro: "Pro",
  team: "Team",
};

const PLAN_COPY: Record<string, { title: string; benefits: string[] }> = {
  free: {
    title: "Free Forever",
    benefits: [
      "Core industries unlocked",
      "Daily generation & analysis limits",
      "Personal favorites",
    ],
  },
  pro: {
    title: "Pro Power",
    benefits: [
      "All industries",
      "Unlimited favorites & collections",
      "Full export toolkit",
    ],
  },
  team: {
    title: "Team Workspace",
    benefits: [
      "Shared libraries & analytics",
      "White-label options",
      "Priority support",
    ],
  },
};

export function Sidebar() {
  const { plan, setPlan } = usePromptStore((state) => ({
    plan: state.plan,
    setPlan: state.setPlan,
  }));

  const planCopy = useMemo(() => PLAN_COPY[plan], [plan]);

  const handleScroll = (id: string) => {
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <aside className="hidden h-full w-[280px] flex-col rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur xl:flex">
      <div className="mb-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-sky-400 text-xl font-bold text-white shadow-lg">
            PV
          </div>
          <div>
            <p className="text-sm uppercase tracking-wide text-white/60">
              PromptVerse AI
            </p>
            <p className="text-xl font-semibold text-white">
              Find Your Perfect Prompt
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/80">
          <p className="font-medium text-white">{planCopy.title}</p>
          <ul className="mt-2 space-y-1 text-xs text-white/60">
            {planCopy.benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => handleScroll(item.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-white/70 transition-all hover:bg-white/10 hover:text-white",
              item.id === "overview" && "bg-white/10 text-white"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-8 space-y-3 text-sm">
        <p className="text-white/60">Your current plan</p>
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white">
          <span className="text-sm font-semibold uppercase tracking-wide">
            {PLAN_BADGE[plan]}
          </span>
          <span className="text-xs text-white/70">
            {plan === "free" ? "Daily limits apply" : "Unlimited creation"}
          </span>
        </div>

        {plan !== "team" && (
          <button
            onClick={() => setPlan(plan === "free" ? "pro" : "team")}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/40 transition-transform hover:-translate-y-0.5"
          >
            <Rocket className="h-4 w-4" />
            Upgrade to {plan === "free" ? "Pro" : "Team"}
          </button>
        )}
      </div>
    </aside>
  );
}
