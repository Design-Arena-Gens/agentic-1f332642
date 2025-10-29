import { PlanTier, PromptTemplate } from "@/types/prompt";

type PromptVariant = "strategic" | "data" | "creative" | "operational";

interface IndustryDefinition {
  name: string;
  description: string;
  categories: string[];
  roles: string[];
  tones: string[];
  keywords: string[];
}

const MODEL_OPTIONS = [
  "openrouter/auto",
  "openai/gpt-4.1",
  "anthropic/claude-3.5-sonnet",
  "google/gemini-flash-1.5",
  "mistralai/mistral-small-latest",
  "minimax/minimax-text-01",
];

export const INDUSTRIES: IndustryDefinition[] = [
  {
    name: "Marketing",
    description:
      "Campaign strategies, lifecycle journeys, positioning, and creative storytelling for brands and products.",
    categories: [
      "Content Marketing",
      "Growth Experiments",
      "Brand Strategy",
      "Social Media",
      "Lifecycle Automation",
    ],
    roles: [
      "CMO",
      "Performance Marketer",
      "Brand Strategist",
      "Social Media Manager",
      "Copywriter",
      "Lifecycle Manager",
      "SEO Lead",
      "Product Marketer",
    ],
    tones: ["Bold", "Conversational", "Inspirational", "Analytical"],
    keywords: [
      "campaign",
      "audience",
      "conversion",
      "creative",
      "persona",
      "channel mix",
      "growth",
      "positioning",
    ],
  },
  {
    name: "Education",
    description:
      "Curriculum design, student engagement, assessment, and personalized instruction across age groups.",
    categories: [
      "Lesson Planning",
      "Assessment",
      "Academic Research",
      "Student Engagement",
      "EdTech Integration",
    ],
    roles: [
      "Teacher",
      "Instructional Designer",
      "School Administrator",
      "Tutor",
      "Curriculum Lead",
      "Professor",
      "Learning Coach",
      "STEM Educator",
    ],
    tones: ["Supportive", "Professional", "Curious", "Accessible"],
    keywords: [
      "curriculum",
      "learning outcome",
      "differentiation",
      "rubric",
      "assessment",
      "scaffolding",
      "project-based",
      "literacy",
    ],
  },
  {
    name: "Finance",
    description:
      "Financial modeling, forecasting, risk analysis, and strategic decision-making for investors and operators.",
    categories: [
      "Financial Modeling",
      "Investor Relations",
      "FinOps",
      "Wealth Advisory",
      "Risk & Compliance",
    ],
    roles: [
      "CFO",
      "Equity Analyst",
      "Financial Planner",
      "Venture Partner",
      "Risk Officer",
      "Controller",
      "FinOps Lead",
      "Investment Banker",
    ],
    tones: ["Analytical", "Confident", "Conservative", "Fiduciary"],
    keywords: [
      "cash flow",
      "valuation",
      "compliance",
      "due diligence",
      "portfolio",
      "risk matrix",
      "scenario",
      "benchmark",
    ],
  },
  {
    name: "Healthcare",
    description:
      "Patient care, clinical documentation, operational efficiency, and medical research support.",
    categories: [
      "Clinical Care",
      "Patient Communication",
      "Operational Excellence",
      "Medical Research",
      "Public Health",
    ],
    roles: [
      "Physician",
      "Nurse Manager",
      "Healthcare Administrator",
      "Clinical Researcher",
      "Medical Writer",
      "Care Coordinator",
      "Telehealth Specialist",
      "Public Health Officer",
    ],
    tones: ["Compassionate", "Evidence-based", "Reassuring", "Precise"],
    keywords: [
      "diagnostic",
      "treatment plan",
      "patient history",
      "outcome",
      "evidence",
      "clinical",
      "protocol",
      "compliance",
    ],
  },
  {
    name: "Design",
    description:
      "Creative direction, product experiences, visual systems, and UX research insights.",
    categories: [
      "UX Research",
      "Product Design",
      "Brand Systems",
      "Motion & Interaction",
      "Creative Workshops",
    ],
    roles: [
      "Creative Director",
      "Product Designer",
      "UX Researcher",
      "Design Lead",
      "Brand Designer",
      "Design Ops",
      "Service Designer",
      "Design Strategist",
    ],
    tones: ["Human", "Inspired", "Systematic", "Playful"],
    keywords: [
      "wireframe",
      "persona",
      "ideation",
      "prototype",
      "journey",
      "heuristic",
      "visual language",
      "a/b test",
    ],
  },
  {
    name: "Software",
    description:
      "Engineering workflows, architecture decisions, DevOps, and product delivery orchestration.",
    categories: [
      "Architecture",
      "DevOps",
      "Product Delivery",
      "AI Development",
      "Technical Leadership",
    ],
    roles: [
      "CTO",
      "Tech Lead",
      "Full-stack Engineer",
      "ML Engineer",
      "DevOps Engineer",
      "SRE",
      "Product Engineer",
      "QA Lead",
    ],
    tones: ["Technical", "Pragmatic", "Innovative", "Structured"],
    keywords: [
      "architecture",
      "scalability",
      "observability",
      "roadmap",
      "sprint",
      "code quality",
      "automation",
      "deployment",
    ],
  },
  {
    name: "Sales",
    description:
      "Pipeline acceleration, discovery insights, objection handling, and closing strategies.",
    categories: [
      "Prospecting",
      "Discovery",
      "Deal Strategy",
      "Enablement",
      "Customer Success",
    ],
    roles: [
      "Account Executive",
      "SDR",
      "Sales Manager",
      "Revenue Operations",
      "Customer Success Manager",
      "Partnerships Lead",
      "Solutions Consultant",
      "Retention Strategist",
    ],
    tones: ["Persuasive", "Consultative", "Confident", "Empathetic"],
    keywords: [
      "pipeline",
      "discovery",
      "value prop",
      "objections",
      "renewal",
      "playbook",
      "forecast",
      "demo",
    ],
  },
  {
    name: "Writing",
    description:
      "Storytelling frameworks, editorial planning, publishing workflows, and creative breakthroughs.",
    categories: [
      "Long-form",
      "Short-form",
      "Editorial Planning",
      "Fiction",
      "Thought Leadership",
    ],
    roles: [
      "Author",
      "Journalist",
      "Content Strategist",
      "Scriptwriter",
      "Ghostwriter",
      "Technical Writer",
      "Poet",
      "Editor",
    ],
    tones: ["Narrative", "Informative", "Playful", "Empathetic"],
    keywords: [
      "hook",
      "outline",
      "draft",
      "revision",
      "voice",
      "arc",
      "audience",
      "publishing",
    ],
  },
  {
    name: "Legal",
    description:
      "Contract reviews, compliance workflows, policy drafting, and legal research facilitation.",
    categories: [
      "Contracts",
      "Compliance",
      "Litigation",
      "Policy",
      "Corporate Governance",
    ],
    roles: [
      "General Counsel",
      "Corporate Lawyer",
      "Compliance Officer",
      "Paralegal",
      "Policy Advisor",
      "Legal Ops",
      "IP Specialist",
      "M&A Attorney",
    ],
    tones: ["Formal", "Precise", "Authoritative", "Neutral"],
    keywords: [
      "clause",
      "precedent",
      "jurisdiction",
      "compliance",
      "risk",
      "policy",
      "legal basis",
      "interpretation",
    ],
  },
  {
    name: "Real Estate",
    description:
      "Market analysis, property marketing, client advisory, and investment strategies.",
    categories: [
      "Residential",
      "Commercial",
      "Investment",
      "Property Management",
      "Development",
    ],
    roles: [
      "Broker",
      "Property Manager",
      "Investor",
      "Developer",
      "Leasing Agent",
      "Appraiser",
      "Architect",
      "Urban Planner",
    ],
    tones: ["Trustworthy", "Optimistic", "Data-driven", "Concise"],
    keywords: [
      "market comps",
      "valuation",
      "absorption",
      "deal flow",
      "cap rate",
      "amenities",
      "tenant mix",
      "lifestyle",
    ],
  },
  {
    name: "HR",
    description:
      "Talent acquisition, employee development, organizational design, and culture building.",
    categories: [
      "Recruiting",
      "People Operations",
      "Performance",
      "Learning & Development",
      "Culture",
    ],
    roles: [
      "People Partner",
      "Recruiter",
      "HRBP",
      "Chief People Officer",
      "L&D Lead",
      "Compensation Analyst",
      "People Ops Manager",
      "Employee Experience Lead",
    ],
    tones: ["Supportive", "Clear", "Inclusive", "Strategic"],
    keywords: [
      "onboarding",
      "engagement",
      "performance",
      "culture",
      "policy",
      "talent pipeline",
      "retention",
      "feedback",
    ],
  },
  {
    name: "Customer Support",
    description:
      "Help center automation, empathetic support conversations, and success playbooks.",
    categories: [
      "Help Desk",
      "Knowledge Base",
      "Success Playbooks",
      "Feedback Programs",
      "Community",
    ],
    roles: [
      "Support Lead",
      "Customer Advocate",
      "CX Designer",
      "Community Manager",
      "Support Ops",
      "NPS Manager",
      "Escalations Lead",
      "Voice of Customer",
    ],
    tones: ["Empathetic", "Reassuring", "Solution-oriented", "Professional"],
    keywords: [
      "ticket",
      "resolution",
      "knowledge",
      "customer story",
      "feedback loop",
      "playbook",
      "SLA",
      "retention",
    ],
  },
];

const GOALS = [
  "Explain",
  "Summarize",
  "Generate Ideas",
  "Write Content",
  "Analyze",
  "Plan",
  "Research",
  "Strategize",
  "Coach",
];

const VARIANTS: PromptVariant[] = [
  "strategic",
  "data",
  "creative",
  "operational",
];

export interface PromptGenerationFilters {
  search?: string;
  industry?: string;
  goal?: string;
  tone?: string;
  model?: string;
  limit?: number;
  offset?: number;
  plan?: PlanTier;
}

interface PromptGenerationResult {
  prompts: PromptTemplate[];
  totalMatches: number;
  totalLibrarySize: number;
}

function buildPromptContent(
  industry: IndustryDefinition,
  category: string,
  role: string,
  goal: string,
  tone: string,
  variant: PromptVariant,
  keyword: string
) {
  const variantFlavors: Record<PromptVariant, string> = {
    strategic:
      "Include a phased execution roadmap with milestones, required resources, risk mitigation, and alignment to overarching business objectives.",
    data:
      "Reference relevant data sources, KPIs, and benchmarks. Incorporate assumptions, formulas, or tables that can guide quantitative analysis.",
    creative:
      "Inject high-energy storytelling, evocative analogies, and multiple inventive angles tailored to the target audience persona.",
    operational:
      "Create detailed step-by-step workflow guidance, templates, checklists, and SLAs that can be executed by cross-functional teams.",
  };

  return `You are acting as a ${role} within the ${industry.name.toLowerCase()} domain focusing on ${category.toLowerCase()}. Craft a response that will ${goal.toLowerCase()} while maintaining a ${tone.toLowerCase()} tone. Spotlight the keyword "${keyword}" as a through-line. ${variantFlavors[variant]} Ensure the output is structured with headings, bullet points, and action items.`;
}

export const TOTAL_LIBRARY_SIZE =
  INDUSTRIES.reduce((total, industry) => {
    return (
      total +
      industry.categories.length *
        industry.roles.length *
        GOALS.length *
        industry.tones.length *
        VARIANTS.length
    );
  }, 0) * 2; // each combination generates two templates with different keywords

export function generatePrompts(
  filters: PromptGenerationFilters = {}
): PromptGenerationResult {
  const {
    search,
    industry: industryFilter,
    goal: goalFilter,
    tone: toneFilter,
    model: modelFilter,
    limit = 60,
    offset = 0,
    plan = "free",
  } = filters;

  const results: PromptTemplate[] = [];
  let matches = 0;

  const normalize = (value: string) => value.toLowerCase();
  const searchTerms = search
    ? search
        .split(/[,\s]+/)
        .map((term) => term.trim().toLowerCase())
        .filter(Boolean)
    : [];

  const availableIndustries = industriesForPlan(plan);

  outer: for (const industry of availableIndustries) {
    if (industryFilter && normalize(industry.name) !== normalize(industryFilter)) {
      continue;
    }

    for (const category of industry.categories) {
      for (const role of industry.roles) {
        for (const goal of GOALS) {
          if (goalFilter && normalize(goal) !== normalize(goalFilter)) {
            continue;
          }

          for (const tone of industry.tones) {
            if (toneFilter && normalize(tone) !== normalize(toneFilter)) {
              continue;
            }

            for (const variant of VARIANTS) {
              const keywords = industry.keywords.slice(0, 2);

              for (const keyword of keywords) {
                const id = `${industry.name}-${category}-${role}-${goal}-${tone}-${variant}-${keyword}`
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-");

                const modelPreference =
                  MODEL_OPTIONS[(matches + keyword.length) % MODEL_OPTIONS.length];

                const template: PromptTemplate = {
                  id,
                  industry: industry.name,
                  category,
                  role,
                  goal: goal as PromptTemplate["goal"],
                  tone,
                  modelPreference,
                  premium: plan === "free" && industry.roles.indexOf(role) > 3,
                  title: `${goal} as a ${role}`,
                  tags: [industry.name, goal, tone, role, category],
                  content: buildPromptContent(
                    industry,
                    category,
                    role,
                    goal,
                    tone,
                    variant,
                    keyword
                  ),
                };

                const haystack = [
                  template.title,
                  template.industry,
                  template.category,
                  template.role,
                  template.goal,
                  template.tone,
                  template.content,
                  template.tags.join(" "),
                ].map((value) => value.toLowerCase());

                const matchesSearch = searchTerms.every((term) =>
                  haystack.some((value) => value.includes(term))
                );

                if (searchTerms.length && !matchesSearch) {
                  continue;
                }

                if (modelFilter && template.modelPreference !== modelFilter) {
                  continue;
                }

                matches += 1;

                if (matches <= offset) {
                  continue;
                }

                results.push(template);

                if (results.length >= limit) {
                  continue outer;
                }
              }
            }
          }
        }
      }
    }
  }

  return {
    prompts: results,
    totalMatches: matches,
    totalLibrarySize: TOTAL_LIBRARY_SIZE,
  };
}

export function getIndustryByName(name: string) {
  return INDUSTRIES.find(
    (industry) => industry.name.toLowerCase() === name.toLowerCase()
  );
}

export const AVAILABLE_TONES = Array.from(
  new Set(INDUSTRIES.flatMap((industry) => industry.tones))
);

export const AVAILABLE_MODELS = MODEL_OPTIONS;

export const GOAL_OPTIONS = GOALS;

export function industriesForPlan(plan: PlanTier) {
  return INDUSTRIES.filter((industry) => {
    if (plan === "free") {
      return ["Marketing", "Education", "Software", "Writing"].includes(
        industry.name
      );
    }
    if (plan === "pro") {
      return industry.name !== "Legal";
    }
    return true;
  });
}
