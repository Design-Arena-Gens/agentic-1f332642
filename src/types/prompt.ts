export type PromptGoal =
  | "Explain"
  | "Summarize"
  | "Generate Ideas"
  | "Write Content"
  | "Analyze"
  | "Plan"
  | "Research"
  | "Strategize"
  | "Coach";

export interface PromptTemplate {
  id: string;
  title: string;
  industry: string;
  category: string;
  role: string;
  goal: PromptGoal;
  tone: string;
  modelPreference: string;
  content: string;
  tags: string[];
  premium: boolean;
}

export interface Collection {
  id: string;
  name: string;
  promptIds: string[];
}

export interface PromptAnalysis {
  score: number;
  clarity: string;
  structure: string;
  improvements: string[];
  suggestedPrompt: string;
}

export type PlanTier = "free" | "pro" | "team";
