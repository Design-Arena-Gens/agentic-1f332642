"use client";

import { Sidebar } from "@/components/Sidebar";
import { PromptCard } from "@/components/PromptCard";
import { GeneratedPromptCard } from "@/components/GeneratedPromptCard";
import {
  AVAILABLE_MODELS,
  AVAILABLE_TONES,
  GOAL_OPTIONS,
  INDUSTRIES,
  industriesForPlan,
} from "@/data/library";
import { exportPromptToPDF } from "@/lib/export";
import { encodeSharePayload } from "@/lib/utils";
import { usePromptStore } from "@/store/usePromptStore";
import { PromptAnalysis, PromptTemplate } from "@/types/prompt";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Filter,
  Loader2,
  Lock,
  Search,
  ShieldCheck,
  Zap,
  PlusCircle,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const LIBRARY_PAGE_SIZE = 30;

interface GeneratedPrompt {
  id: string;
  label: string;
  content: string;
}

export default function Home() {
  const {
    plan,
    favorites,
    toggleFavorite,
    isFavorite,
    collections,
    addToCollection,
    createCollection,
    deleteCollection,
    canGenerate,
    recordGeneration,
    canAnalyze,
    recordAnalysis,
  } = usePromptStore((state) => ({
    plan: state.plan,
    favorites: state.favorites,
    toggleFavorite: state.toggleFavorite,
    isFavorite: state.isFavorite,
    collections: state.collections,
    addToCollection: state.addToCollection,
    createCollection: state.createCollection,
    deleteCollection: state.deleteCollection,
    canGenerate: state.canGenerate,
    recordGeneration: state.recordGeneration,
    canAnalyze: state.canAnalyze,
    recordAnalysis: state.recordAnalysis,
  }));

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("All");
  const [selectedGoal, setSelectedGoal] = useState("All");
  const [selectedTone, setSelectedTone] = useState("All");
  const [modelFilter, setModelFilter] = useState("All");
  const [libraryPrompts, setLibraryPrompts] = useState<PromptTemplate[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [totalLibrarySize, setTotalLibrarySize] = useState(0);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const [builderIndustry, setBuilderIndustry] = useState("Marketing");
  const [builderRole, setBuilderRole] = useState("CMO");
  const [builderGoal, setBuilderGoal] = useState("Write Content");
  const [builderTone, setBuilderTone] = useState("Bold");
  const [builderAudience, setBuilderAudience] = useState("Growth teams");
  const [builderContext, setBuilderContext] = useState("");
  const [builderModel, setBuilderModel] = useState("minimax/minimax-text-01");

  const [generatedPrompts, setGeneratedPrompts] = useState<GeneratedPrompt[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [analysisPrompt, setAnalysisPrompt] = useState("");
  const [analysis, setAnalysis] = useState<PromptAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [collectionName, setCollectionName] = useState("");

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 320);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, selectedIndustry, selectedGoal, selectedTone, modelFilter, plan]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadPrompts() {
      try {
        setLibraryLoading(true);
        setLibraryError(null);
        const params = new URLSearchParams({
          plan,
          limit: String(LIBRARY_PAGE_SIZE),
          offset: String(page * LIBRARY_PAGE_SIZE),
        });
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (selectedIndustry !== "All") params.set("industry", selectedIndustry);
        if (selectedGoal !== "All") params.set("goal", selectedGoal);
        if (selectedTone !== "All") params.set("tone", selectedTone);
        if (modelFilter !== "All") params.set("model", modelFilter);

        const response = await fetch(`/api/library?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load prompt library");
        }

        const data = await response.json();
        setTotalMatches(data.totalMatches);
        setTotalLibrarySize(data.totalLibrarySize);
        setLibraryPrompts((prev) =>
          page === 0 ? data.prompts : [...prev, ...data.prompts]
        );
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.error(error);
          const message = error instanceof Error ? error.message : "Unable to load prompts";
          setLibraryError(message);
        }
      } finally {
        setLibraryLoading(false);
      }
    }

    loadPrompts();

    return () => controller.abort();
  }, [page, debouncedSearch, selectedIndustry, selectedGoal, selectedTone, modelFilter, plan]);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timeout);
  }, [toast]);

  const planIndustries = useMemo(() => industriesForPlan(plan), [plan]);
  const selectedIndustryDefinition = useMemo(
    () => INDUSTRIES.find((industry) => industry.name === builderIndustry) ?? INDUSTRIES[0],
    [builderIndustry]
  );

  useEffect(() => {
    setBuilderRole(selectedIndustryDefinition.roles[0]);
    setBuilderTone(selectedIndustryDefinition.tones[0]);
  }, [selectedIndustryDefinition]);

  const favoriteList = useMemo(
    () => Object.values(favorites).sort((a, b) => a.title.localeCompare(b.title)),
    [favorites]
  );

  const totalCollections = collections.length;

  const copyToClipboard = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setToast("Copied to clipboard");
    } catch (error) {
      console.error("Clipboard error", error);
      setToast("Unable to copy to clipboard");
    }
  };

  const handleSharePrompt = async (
    payload: { title: string; content: string; metadata?: Record<string, unknown> }
  ) => {
    if (typeof window === "undefined") return;
    const token = encodeSharePayload(payload);
    const url = `${window.location.origin}/share?token=${token}`;
    await copyToClipboard(url);
    setToast("Share link copied");
  };

  const handleGeneratePrompts = async () => {
    if (!canGenerate()) {
      setToast("Daily generation limit reached — upgrade to unlock more");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch("/api/builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          industry: builderIndustry,
          role: builderRole,
          goal: builderGoal,
          tone: builderTone,
          model: builderModel,
          audience: builderAudience,
          context: builderContext,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to generate prompts");
      }

      const data = await response.json();
      setGeneratedPrompts(data.prompts);
      recordGeneration();
      setToast("Custom prompts generated");
    } catch (error) {
      console.error(error);
      setToast("Generation failed. Please try again");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnalyzePrompt = async () => {
    if (!analysisPrompt.trim()) {
      setToast("Paste a prompt to analyze");
      return;
    }
    if (!canAnalyze()) {
      setToast("Daily analyzer limit reached — upgrade to continue");
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: analysisPrompt, goal: selectedGoal }),
      });

      if (!response.ok) {
        throw new Error("Unable to analyze prompt");
      }

      const data = await response.json();
      setAnalysis(data.analysis);
      recordAnalysis();
      setToast("Prompt analyzed successfully");
    } catch (error) {
      console.error(error);
      setToast("Prompt analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex min-h-screen gap-8 p-6 xl:p-10">
      <Sidebar />

      <main className="flex-1 space-y-20">
        {toast && (
          <div className="fixed right-10 top-10 z-50 rounded-2xl border border-white/10 bg-slate-900/90 px-5 py-3 text-sm text-white shadow-xl">
            {toast}
          </div>
        )}

        <section id="overview" className="space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-4xl border border-white/10 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-10 text-white shadow-[0_40px_120px_-40px_rgba(59,130,246,0.45)]"
          >
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-indigo-500/40 via-purple-500/40 to-pink-500/40 blur-3xl" />
            <div className="relative z-10 grid gap-10 lg:grid-cols-[2fr_1fr] lg:items-center">
              <div className="space-y-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold uppercase tracking-wide text-white/80">
                  <Zap className="h-4 w-4" /> PromptVerse AI
                </span>
                <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
                  Find, generate, and improve prompts for every industry in one hub.
                </h1>
                <p className="max-w-2xl text-lg text-white/70">
                  PromptVerse AI delivers a living library of 20,000+ curated prompts, an intelligent prompt builder, and privacy-first analyzer — crafted for teams that demand speed, quality, and data safety.
                </p>
                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={() => document.getElementById("builder")?.scrollIntoView({ behavior: "smooth" })}
                    className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                  >
                    Launch Prompt Builder
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </button>
                  <button
                    onClick={() => document.getElementById("library")?.scrollIntoView({ behavior: "smooth" })}
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:border-white"
                  >
                    Browse Prompt Library
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  {["Privacy-first", "No data retention", "GDPR ready"].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70"
                    >
                      <ShieldCheck className="h-4 w-4 text-emerald-300" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
              <div className="hidden h-full rounded-3xl border border-white/10 bg-white/10 p-6 text-sm text-white/80 lg:flex lg:flex-col lg:gap-4">
                <p className="text-xs uppercase tracking-wide text-white/50">
                  Live usage overview
                </p>
                <div>
                  <p className="text-4xl font-semibold text-white">
                    {totalLibrarySize.toLocaleString()}+
                  </p>
                  <p className="text-sm text-white/60">prompt blueprints</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold text-white">
                    {favoriteList.length}
                  </p>
                  <p className="text-sm text-white/60">personal favorites</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold text-white">
                    {collections.length}
                  </p>
                  <p className="text-sm text-white/60">collections organized</p>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section id="library" className="space-y-8">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-sm uppercase tracking-wide text-white/50">
                Prompt Library
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-white">
                20,000+ curated prompts by industry, goal, and tone
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-white/60">
                Use search, goal filters, and tone matching to surface high-performing prompts. Free plans access a rotating subset of industries.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search for email marketing, research summary, ..."
                  className="w-full rounded-full border border-white/10 bg-white/10 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs text-white/60">
                <Filter className="h-3.5 w-3.5" />
                {totalMatches.toLocaleString()} results
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <select
              value={selectedIndustry}
              onChange={(event) => setSelectedIndustry(event.target.value)}
              className="h-12 rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white focus:border-white/40 focus:outline-none"
            >
              <option value="All">All industries</option>
              {planIndustries.map((industry) => (
                <option key={industry.name} value={industry.name}>
                  {industry.name}
                </option>
              ))}
            </select>
            <select
              value={selectedGoal}
              onChange={(event) => setSelectedGoal(event.target.value)}
              className="h-12 rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white focus:border-white/40 focus:outline-none"
            >
              <option value="All">All goals</option>
              {GOAL_OPTIONS.map((goal) => (
                <option key={goal} value={goal}>
                  {goal}
                </option>
              ))}
            </select>
            <select
              value={selectedTone}
              onChange={(event) => setSelectedTone(event.target.value)}
              className="h-12 rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white focus:border-white/40 focus:outline-none"
            >
              <option value="All">All tones</option>
              {AVAILABLE_TONES.map((tone) => (
                <option key={tone} value={tone}>
                  {tone}
                </option>
              ))}
            </select>
            <select
              value={modelFilter}
              onChange={(event) => setModelFilter(event.target.value)}
              className="h-12 rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white focus:border-white/40 focus:outline-none"
            >
              <option value="All">All models</option>
              {AVAILABLE_MODELS.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          </div>

          {libraryError && (
            <div className="rounded-3xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {libraryError}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {libraryPrompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                isFavorite={isFavorite(prompt.id)}
                onToggleFavorite={toggleFavorite}
                onCopy={(item) => copyToClipboard(item.content)}
                onExport={(item) => exportPromptToPDF(item.title, item.content)}
                onShare={(item) =>
                  handleSharePrompt({
                    title: item.title,
                    content: item.content,
                    metadata: {
                      industry: item.industry,
                      goal: item.goal,
                      tone: item.tone,
                    },
                  })
                }
                collections={collections}
                onAddToCollection={(collectionId, promptId) =>
                  addToCollection(collectionId, promptId)
                }
              />
            ))}
          </div>

          <div className="flex items-center justify-center">
            <button
              disabled={libraryLoading}
              onClick={() => setPage((prev) => prev + 1)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:border-white disabled:opacity-50"
            >
              {libraryLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
              Load more prompts
            </button>
          </div>
        </section>

        <section id="builder" className="space-y-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-wide text-white/50">
                AI Prompt Builder
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-white">
                Generate role-ready prompts in seconds
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-white/60">
                Select your industry, role, and goal. PromptVerse AI engineers 3-5 optimized prompts with contextual placeholders and execution checklists.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs text-white/70">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              Zero data retention — prompts are generated on the fly.
            </div>
          </div>

          <div className="grid gap-6 rounded-4xl border border-white/10 bg-white/5 p-6 shadow-[0_30px_100px_-40px_rgba(79,70,229,0.55)] lg:grid-cols-[1.1fr_1fr]">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wide text-white/50">
                    Industry
                  </label>
                  <select
                    value={builderIndustry}
                    onChange={(event) => setBuilderIndustry(event.target.value)}
                    className="h-12 w-full rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white focus:border-white/40 focus:outline-none"
                  >
                    {planIndustries.map((industry) => (
                      <option key={industry.name} value={industry.name}>
                        {industry.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wide text-white/50">
                    Role
                  </label>
                  <select
                    value={builderRole}
                    onChange={(event) => setBuilderRole(event.target.value)}
                    className="h-12 w-full rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white focus:border-white/40 focus:outline-none"
                  >
                    {selectedIndustryDefinition.roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wide text-white/50">
                    Goal
                  </label>
                  <select
                    value={builderGoal}
                    onChange={(event) => setBuilderGoal(event.target.value)}
                    className="h-12 w-full rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white focus:border-white/40 focus:outline-none"
                  >
                    {GOAL_OPTIONS.map((goal) => (
                      <option key={goal} value={goal}>
                        {goal}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wide text-white/50">
                    Tone
                  </label>
                  <select
                    value={builderTone}
                    onChange={(event) => setBuilderTone(event.target.value)}
                    className="h-12 w-full rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white focus:border-white/40 focus:outline-none"
                  >
                    {selectedIndustryDefinition.tones.map((tone) => (
                      <option key={tone} value={tone}>
                        {tone}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wide text-white/50">
                    Primary audience
                  </label>
                  <input
                    value={builderAudience}
                    onChange={(event) => setBuilderAudience(event.target.value)}
                    className="h-12 w-full rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white focus:border-white/40 focus:outline-none"
                    placeholder="e.g. product marketing team"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wide text-white/50">
                    Model preference
                  </label>
                  <select
                    value={builderModel}
                    onChange={(event) => setBuilderModel(event.target.value)}
                    className="h-12 w-full rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white focus:border-white/40 focus:outline-none"
                  >
                    {AVAILABLE_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wide text-white/50">
                  Context (optional)
                </label>
                <textarea
                  value={builderContext}
                  onChange={(event) => setBuilderContext(event.target.value)}
                  placeholder="Add launch details, KPIs, audience insights, or constraints."
                  className="min-h-[120px] w-full rounded-3xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-white/40 focus:outline-none"
                />
              </div>
              <button
                onClick={handleGeneratePrompts}
                disabled={isGenerating}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/40 transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Zap className="h-4 w-4" />
                )}
                Generate prompts
              </button>
              {plan === "free" && (
                <p className="text-xs text-white/50">
                  Free plan includes 5 custom generations per day. Upgrade for unlimited creative runs and export tools.
                </p>
              )}
            </div>
            <div className="grid gap-4">
              {generatedPrompts.length === 0 && !isGenerating && (
                <div className="flex h-full flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/15 bg-white/5 p-10 text-center text-sm text-white/60">
                  <Lock className="h-6 w-6 text-white/40" />
                  Configure your industry, role, and goal to generate custom prompt stacks.
                </div>
              )}
              {isGenerating && (
                <div className="flex h-full flex-col items-center justify-center gap-4 rounded-3xl border border-white/10 bg-white/10 p-10 text-white/70">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  Generating tailored prompts…
                </div>
              )}
              {generatedPrompts.map((prompt) => (
                <GeneratedPromptCard
                  key={prompt.id}
                  prompt={prompt}
                  onCopy={(item) => copyToClipboard(item.content)}
                  onShare={(item) =>
                    handleSharePrompt({ title: item.label, content: item.content })
                  }
                />
              ))}
            </div>
          </div>
        </section>

        <section id="analyzer" className="space-y-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-wide text-white/50">
                Prompt Analyzer
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-white">
                Score prompt clarity and get instant upgrades
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-white/60">
                Paste any prompt and receive a clarity score plus concrete improvement suggestions. No prompt data is stored.
              </p>
            </div>
            <div className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs text-white/70">
              Analyzer credits reset every day.
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-4xl border border-white/10 bg-white/5 p-6">
              <textarea
                value={analysisPrompt}
                onChange={(event) => setAnalysisPrompt(event.target.value)}
                placeholder="Paste your prompt to receive actionable feedback..."
                className="min-h-[220px] w-full rounded-3xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-white/40 focus:outline-none"
              />
              <div className="mt-4 flex items-center justify-between text-xs text-white/50">
                <span>{analysisPrompt.length} characters</span>
                <button
                  onClick={handleAnalyzePrompt}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 disabled:opacity-60"
                >
                  {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}Analyze prompt
                </button>
              </div>
            </div>
            <div className="rounded-4xl border border-white/10 bg-white/5 p-6">
              {analysis ? (
                <div className="space-y-4 text-sm text-white/70">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-white/50">
                      Overall score
                    </p>
                    <p className="mt-1 text-4xl font-semibold text-white">
                      {analysis.score}/100
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-white/50">
                      Clarity
                    </p>
                    <p className="mt-1 leading-relaxed">{analysis.clarity}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-white/50">
                      Structure feedback
                    </p>
                    <p className="mt-1 leading-relaxed">{analysis.structure}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-white/50">
                      Improvements
                    </p>
                    <ul className="mt-2 space-y-2">
                      {analysis.improvements.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="mt-1 h-4 w-4 text-emerald-300" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-4 text-white/80">
                    <p className="text-xs uppercase tracking-wide text-white/50">
                      Suggested upgrade
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                      {analysis.suggestedPrompt}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-sm text-white/60">
                  Drop a prompt to receive clarity scores & tailored improvements.
                </div>
              )}
            </div>
          </div>
        </section>

        <section id="favorites" className="space-y-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-wide text-white/50">
                Favorites & Collections
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-white">
                Organize your prompt workflow library
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-white/60">
                Save prompts you love, bundle them into collections, and keep your best ideas a click away. Collections sync locally — no data leaves your device.
              </p>
            </div>
            <div className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs text-white/70">
              {totalCollections} collections • {favoriteList.length} favorites
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="space-y-4 rounded-4xl border border-white/10 bg-white/5 p-6">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wide text-white/50">
                  Create new collection
                </label>
                <input
                  value={collectionName}
                  onChange={(event) => setCollectionName(event.target.value)}
                  placeholder={plan === "free" ? "Free plan: up to 2 collections" : "Name your collection"}
                  className="h-12 w-full rounded-2xl border border-white/10 bg-white/10 px-4 text-sm text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
                />
              </div>
              <button
                onClick={() => {
                  if (!collectionName.trim()) {
                    setToast("Name your collection first");
                    return;
                  }
                  if (plan === "free" && collections.length >= 2) {
                    setToast("Upgrade to unlock more collections");
                    return;
                  }
                  if (plan === "pro" && collections.length >= 8) {
                    setToast("Switch to Team for unlimited shared collections");
                    return;
                  }
                  createCollection(collectionName.trim());
                  setCollectionName("");
                  setToast("Collection created");
                }}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
              >
                <PlusCircle className="h-4 w-4" />
                Create collection
              </button>
              {plan === "free" && (
                <p className="text-xs text-white/50">
                  Free plan includes two personal collections. Upgrade for unlimited shared folders and analytics.
                </p>
              )}
            </div>

            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                {collections.map((collection) => (
                  <div
                    key={collection.id}
                    className="flex flex-col gap-2 rounded-3xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-white">
                        {collection.name}
                      </h3>
                      <button
                        onClick={() => deleteCollection(collection.id)}
                        className="rounded-full border border-white/10 p-2 text-white/40 transition hover:border-red-300/40 hover:text-red-200"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-white/50">
                      {collection.promptIds.length} prompts saved
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs text-white/60">
                      {collection.promptIds.slice(0, 4).map((id) => (
                        <span key={id} className="rounded-full bg-white/10 px-3 py-1">
                          {favorites[id]?.title ?? id}
                        </span>
                      ))}
                      {collection.promptIds.length > 4 && (
                        <span className="rounded-full bg-white/10 px-3 py-1">
                          +{collection.promptIds.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {favoriteList.length === 0 && (
                  <div className="md:col-span-2 rounded-4xl border border-dashed border-white/15 bg-white/5 p-10 text-center text-sm text-white/60">
                    Favorite prompts from the library or builder to see them here.
                  </div>
                )}
                {favoriteList.map((prompt) => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    isFavorite={true}
                    onToggleFavorite={toggleFavorite}
                    onCopy={(item) => copyToClipboard(item.content)}
                    onExport={(item) => exportPromptToPDF(item.title, item.content)}
                    onShare={(item) =>
                      handleSharePrompt({
                        title: item.title,
                        content: item.content,
                        metadata: { industry: item.industry, goal: item.goal },
                      })
                    }
                    collections={collections}
                    onAddToCollection={(collectionId, promptId) =>
                      addToCollection(collectionId, promptId)
                    }
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="space-y-12">
          <div className="text-center">
            <p className="text-sm uppercase tracking-wide text-white/50">
              Pricing & Plans
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-white">
              Pick a plan that scales with your creativity
            </h2>
            <p className="mt-3 text-sm text-white/60">
              Start free. Upgrade when you need exports, shared workspaces, or enterprise-ready governance.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {[{
              name: "Free",
              price: "$0",
              description: "Jumpstart with core industries and daily generation credits.",
              features: ["Core industries", "5 custom prompts/day", "Prompt analyzer (3/day)", "Favorites & 2 collections"],
              cta: "Start for free",
              highlighted: plan === "free",
            }, {
              name: "Pro",
              price: "$9",
              description: "Unlock every industry, unlimited exports, and priority generation.",
              features: ["All industries unlocked", "Unlimited generations", "Unlimited collections", "PDF export & share links"],
              cta: "Upgrade to Pro",
              highlighted: plan === "pro",
            }, {
              name: "Team",
              price: "$49",
              description: "Built for teams that need governance, analytics, and white-labeling.",
              features: ["Shared folders & analytics", "Admin controls", "Custom branding", "Priority SLA"],
              cta: "Request Team access",
              highlighted: plan === "team",
            }].map((tier) => (
              <div
                key={tier.name}
                className={
                  "flex h-full flex-col gap-6 rounded-4xl border border-white/10 bg-white/5 p-8 text-left text-white shadow-[0_30px_90px_-45px_rgba(59,130,246,0.6)]" +
                  (tier.highlighted ? " border-indigo-400/80 bg-white/10" : "")
                }
              >
                <div>
                  <p className="text-sm uppercase tracking-wide text-white/50">
                    {tier.name}
                  </p>
                  <p className="mt-2 text-4xl font-semibold">{tier.price}<span className="text-lg text-white/60">/month</span></p>
                  <p className="mt-3 text-sm text-white/60">{tier.description}</p>
                </div>
                <ul className="space-y-2 text-sm text-white/70">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="mt-1 h-4 w-4 text-emerald-300" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm font-semibold text-white transition hover:border-white">
                  {tier.cta}
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-4xl border border-white/10 bg-gradient-to-r from-indigo-600/40 via-purple-600/40 to-pink-600/40 p-10 text-center text-white">
            <h3 className="text-2xl font-semibold">Need PromptVerse AI for your organization?</h3>
            <p className="mt-2 text-sm text-white/70">
              Get white-label licensing, role-based access control, and dedicated onboarding for districts, universities, or large creative teams.
            </p>
            <Link
              href="mailto:hello@promptverse.ai"
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Contact sales
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <footer className="mb-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row">
          <span>© {new Date().getFullYear()} PromptVerse AI. Privacy-first prompt workflows.</span>
          <div className="flex items-center gap-4">
            <Link href="/share?token=demo" className="hover:text-white/70">
              Demo share link
            </Link>
            <Link href="mailto:legal@promptverse.ai" className="hover:text-white/70">
              Privacy-first
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
