import { NextRequest, NextResponse } from "next/server";
import { createAuthedClient } from "@/lib/supabase";

function extractToken(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  return auth.slice(7);
}

export async function GET(req: NextRequest) {
  const token = extractToken(req);
  if (!token) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  const client = createAuthedClient(token);
  const { data: { user } } = await client.auth.getUser();
  if (!user) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  const { data, error } = await client
    .from("contents")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ contents: data ?? [] });
}

export async function POST(req: NextRequest) {
  const token = extractToken(req);
  if (!token) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  const client = createAuthedClient(token);
  const { data: { user } } = await client.auth.getUser();
  if (!user) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  let body: { title: string; companyName: string; topic: string; outputTypes: string[]; content: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "요청 형식 오류" }, { status: 400 });
  }

  if (!body.title?.trim()) {
    return NextResponse.json({ error: "제목을 입력하세요." }, { status: 400 });
  }

  const { data, error } = await client.from("contents").insert({
    user_id: user.id,
    title: body.title.trim(),
    company_name: body.companyName ?? "",
    topic: body.topic ?? "",
    output_types: body.outputTypes ?? [],
    content: body.content,
  }).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ content: data }, { status: 201 });
}
