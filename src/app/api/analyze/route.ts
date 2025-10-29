import { NextResponse } from "next/server";

interface AnalyzePayload {
  prompt: string;
  goal?: string;
  model?: string;
}

const FALLBACK_ANALYSIS = {
  score: 68,
  clarity: "Good structure but could benefit from sharper intent in the opening line.",
  structure: "The prompt has a clear ask and definitions, yet lacks explicit formatting guidance for the response.",
  improvements: [
    "Add bullets or numbered instructions to guide output sections.",
    "Clarify what success looks like for the response.",
    "Provide any known constraints such as word count, voice, or data inputs.",
  ],
  suggestedPrompt:
    "You are {{role}} helping {{audience}} accomplish {{goal}}. Provide: 1) Insight summary, 2) Recommended actions with rationale, 3) Risks or dependencies, 4) Specific examples or templates. Use a confident, supportive voice and limit the response to {{preferred_length}}.",
};

const MODEL = "minimax/minimax-text-01";

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const body = (await request.json()) as AnalyzePayload;

  if (!body.prompt) {
    return NextResponse.json(
      { error: "Prompt text is required" },
      { status: 400 }
    );
  }

  if (!apiKey) {
    return NextResponse.json({
      analysis: FALLBACK_ANALYSIS,
      source: "fallback",
    });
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
          {
            role: "system",
            content:
              "You are PromptVerse AI's prompt quality assistant. Evaluate prompts for clarity and offer structured improvement suggestions. Respond in JSON.",
          },
          {
            role: "user",
            content: `Prompt: ${body.prompt}\nGoal: ${body.goal ?? "General"}\n\nReturn JSON with fields score (0-100), clarity, structure, improvements (array of strings), suggestedPrompt (a revised prompt).`,
          },
        ],
        temperature: 0.4,
        max_tokens: 600,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter error ${response.status}`);
    }

    const payload = await response.json();
    const messageContent: string = payload?.choices?.[0]?.message?.content;

    const jsonStart = messageContent.indexOf("{");
    const jsonEnd = messageContent.lastIndexOf("}");
    const raw = messageContent.slice(jsonStart, jsonEnd + 1);
    const parsed = JSON.parse(raw);

    return NextResponse.json({
      analysis: parsed,
      source: "openrouter",
      model: body.model || MODEL,
    });
  } catch (error) {
    console.error("Failed to analyze prompt", error);
    return NextResponse.json({
      analysis: FALLBACK_ANALYSIS,
      source: "fallback",
    });
  }
}
