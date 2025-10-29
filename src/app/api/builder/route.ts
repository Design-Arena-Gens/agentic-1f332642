import { NextResponse } from "next/server";

interface BuilderPayload {
  industry: string;
  role: string;
  goal: string;
  tone?: string;
  model?: string;
  audience?: string;
  context?: string;
}

const FALLBACK_RESPONSES = [
  "Craft a structured response outlining the core pillars, actionable steps, and measurable outcomes for the objective.",
  "Provide a creative angle, a data-backed argument, and a clear CTA aligned to the target audience's needs.",
  "Break the work into phases with timelines, owners, and success metrics to enable fast execution.",
];

const MODEL = "minimax/minimax-text-01";

export async function POST(request: Request) {
  const body = (await request.json()) as BuilderPayload;
  const apiKey = process.env.OPENROUTER_API_KEY;

  const systemPrompt = `You are PromptVerse AI, an elite AI prompt engineer. Generate 3 optimized prompt variations tailored for the user's industry, role, and goal. Each prompt should be highly actionable, reference the desired tone, and include contextual placeholders wrapped with {{double braces}} so users can customize further. Provide a short label for each prompt.`;

  if (!apiKey) {
    return NextResponse.json(
      {
        prompts: FALLBACK_RESPONSES.map((content, index) => ({
          id: `fallback-${index}`,
          label: `Prompt ${index + 1}`,
          content,
        })),
        source: "fallback",
        message: "OPENROUTER_API_KEY not configured. Returning deterministic prompts.",
      },
      { status: 200 }
    );
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "https://promptverse.ai",
        "X-Title": "PromptVerse AI",
      },
      body: JSON.stringify({
        model: body.model || MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Industry: ${body.industry}\nRole: ${body.role}\nGoal: ${body.goal}\nTone: ${body.tone ?? "Adaptive"}\nPrimary Audience: ${body.audience ?? "General"}\nContext: ${body.context ?? "N/A"}\n\nGenerate three world-class prompts formatted as JSON array with objects {label, content}. Each prompt must be 80-140 words and include at least two specific customization placeholders enclosed in double braces. End each prompt with an execution checklist.`,
          },
        ],
        temperature: 0.7,
        top_p: 0.9,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter error: ${response.status} ${response.statusText}`);
    }

    const payload = await response.json();
    const messageContent: string = payload?.choices?.[0]?.message?.content;

    if (!messageContent) {
      throw new Error("No content returned from model");
    }

    const jsonStart = messageContent.indexOf("[");
    const jsonEnd = messageContent.lastIndexOf("]");
    const raw = messageContent.slice(jsonStart, jsonEnd + 1);
    const parsed = JSON.parse(raw) as Array<{ label?: string; content?: string }>;

    return NextResponse.json({
      prompts: parsed.map((item, index: number) => ({
        id: `generated-${Date.now()}-${index}`,
        label: item.label ?? `Prompt ${index + 1}`,
        content: item.content ?? String(item),
      })),
      source: "openrouter",
      model: body.model || MODEL,
    });
  } catch (error) {
    console.error("Failed to generate prompts", error);
    return NextResponse.json(
      {
        prompts: FALLBACK_RESPONSES.map((content, index) => ({
          id: `fallback-${index}`,
          label: `Prompt ${index + 1}`,
          content,
        })),
        source: "fallback",
        message: "Generation failed, returning deterministic prompts.",
      },
      { status: 200 }
    );
  }
}
