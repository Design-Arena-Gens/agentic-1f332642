"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Collection, PlanTier, PromptTemplate } from "@/types/prompt";

interface PromptStoreState {
  plan: PlanTier;
  favorites: Record<string, PromptTemplate>;
  collections: Collection[];
  dailyUsage: {
    date: string;
    generated: number;
    analyzed: number;
  };
  toggleFavorite: (prompt: PromptTemplate) => void;
  isFavorite: (id: string) => boolean;
  createCollection: (name: string) => void;
  addToCollection: (collectionId: string, promptId: string) => void;
  removeFromCollection: (collectionId: string, promptId: string) => void;
  deleteCollection: (collectionId: string) => void;
  setPlan: (plan: PlanTier) => void;
  canGenerate: () => boolean;
  recordGeneration: () => void;
  canAnalyze: () => boolean;
  recordAnalysis: () => void;
  resetUsage: () => void;
}

const DAILY_LIMITS: Record<PlanTier, { generate: number; analyze: number }> = {
  free: { generate: 5, analyze: 3 },
  pro: { generate: 60, analyze: 40 },
  team: { generate: 200, analyze: 200 },
};

function defaultState(): Omit<
  PromptStoreState,
  | "toggleFavorite"
  | "isFavorite"
  | "createCollection"
  | "addToCollection"
  | "removeFromCollection"
  | "deleteCollection"
  | "setPlan"
  | "canGenerate"
  | "recordGeneration"
  | "canAnalyze"
  | "recordAnalysis"
  | "resetUsage"
> {
  return {
    plan: "free",
    favorites: {},
    collections: [
      { id: "startup-stack", name: "My Startup Prompts", promptIds: [] },
      { id: "ai-writing", name: "AI Writing Prompts", promptIds: [] },
    ],
    dailyUsage: { date: new Date().toISOString().slice(0, 10), generated: 0, analyzed: 0 },
  };
}

export const usePromptStore = create<PromptStoreState>()(
  persist(
    (set, get) => ({
      ...defaultState(),
      toggleFavorite: (prompt) => {
        set((state) => {
          const updated = { ...state.favorites };
          let collections = state.collections;
          if (updated[prompt.id]) {
            delete updated[prompt.id];
            collections = collections.map((collection) => ({
              ...collection,
              promptIds: collection.promptIds.filter((id) => id !== prompt.id),
            }));
          } else {
            updated[prompt.id] = prompt;
          }
          return { favorites: updated, collections };
        });
      },
      isFavorite: (id) => Boolean(get().favorites[id]),
      createCollection: (name) => {
        const { plan, collections } = get();
        if (plan === "free" && collections.length >= 2) return;
        if (plan === "pro" && collections.length >= 8) return;

        const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
        set((state) => ({
          collections: [...state.collections, { id, name, promptIds: [] }],
        }));
      },
      addToCollection: (collectionId, promptId) => {
        set((state) => ({
          collections: state.collections.map((collection) =>
            collection.id === collectionId && !collection.promptIds.includes(promptId)
              ? { ...collection, promptIds: [...collection.promptIds, promptId] }
              : collection
          ),
        }));
      },
      removeFromCollection: (collectionId, promptId) => {
        set((state) => ({
          collections: state.collections.map((collection) =>
            collection.id === collectionId
              ? {
                  ...collection,
                  promptIds: collection.promptIds.filter((id) => id !== promptId),
                }
              : collection
          ),
        }));
      },
      deleteCollection: (collectionId) => {
        set((state) => ({
          collections: state.collections.filter((collection) => collection.id !== collectionId),
        }));
      },
      setPlan: (plan) => set({ plan }),
      canGenerate: () => {
        const state = get();
        const today = new Date().toISOString().slice(0, 10);
        if (state.dailyUsage.date !== today) {
          state.resetUsage();
        }
        const limit = DAILY_LIMITS[state.plan].generate;
        return state.plan === "team" || state.dailyUsage.generated < limit;
      },
      recordGeneration: () => {
        const state = get();
        const today = new Date().toISOString().slice(0, 10);
        if (state.dailyUsage.date !== today) {
          state.resetUsage();
        }
        set((current) => ({
          dailyUsage: {
            ...current.dailyUsage,
            generated: current.dailyUsage.generated + 1,
          },
        }));
      },
      canAnalyze: () => {
        const state = get();
        const today = new Date().toISOString().slice(0, 10);
        if (state.dailyUsage.date !== today) {
          state.resetUsage();
        }
        const limit = DAILY_LIMITS[state.plan].analyze;
        return state.plan === "team" || state.dailyUsage.analyzed < limit;
      },
      recordAnalysis: () => {
        const state = get();
        const today = new Date().toISOString().slice(0, 10);
        if (state.dailyUsage.date !== today) {
          state.resetUsage();
        }
        set((current) => ({
          dailyUsage: {
            ...current.dailyUsage,
            analyzed: current.dailyUsage.analyzed + 1,
          },
        }));
      },
      resetUsage: () => {
        set({
          dailyUsage: {
            date: new Date().toISOString().slice(0, 10),
            generated: 0,
            analyzed: 0,
          },
        });
      },
    }),
    {
      name: "promptverse-ai-store",
      partialize: (state) => ({
        plan: state.plan,
        favorites: state.favorites,
        collections: state.collections,
        dailyUsage: state.dailyUsage,
      }),
    }
  )
);
