import { NextResponse } from "next/server";
import { generatePrompts } from "@/data/library";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const search = searchParams.get("search") ?? undefined;
  const industry = searchParams.get("industry") ?? undefined;
  const goal = searchParams.get("goal") ?? undefined;
  const tone = searchParams.get("tone") ?? undefined;
  const model = searchParams.get("model") ?? undefined;
  const plan = (searchParams.get("plan") ?? "free") as
    | "free"
    | "pro"
    | "team";

  const limit = Number(searchParams.get("limit") ?? "60");
  const offset = Number(searchParams.get("offset") ?? "0");

  const { prompts, totalMatches, totalLibrarySize } = generatePrompts({
    search,
    industry,
    goal,
    tone,
    model,
    limit: Math.min(limit, 200),
    offset,
    plan,
  });

  return NextResponse.json({
    prompts,
    totalMatches,
    totalLibrarySize,
  });
}
