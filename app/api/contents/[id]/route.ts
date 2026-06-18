import { NextRequest, NextResponse } from "next/server";
import { createAuthedClient } from "@/lib/supabase";

function extractToken(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  return auth.slice(7);
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req);
  if (!token) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  const client = createAuthedClient(token);
  const { data: { user } } = await client.auth.getUser();
  if (!user) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  const { id } = await params;
  const { data, error } = await client.from("contents").select("*").eq("id", id).single();

  if (error || !data) return NextResponse.json({ error: "콘텐츠를 찾을 수 없습니다." }, { status: 404 });
  return NextResponse.json({ content: data });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req);
  if (!token) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  const client = createAuthedClient(token);
  const { data: { user } } = await client.auth.getUser();
  if (!user) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  const { id } = await params;
  let body: { title?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "요청 형식 오류" }, { status: 400 });
  }

  const { data, error } = await client
    .from("contents")
    .update({ title: body.title?.trim(), updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) return NextResponse.json({ error: "수정 실패" }, { status: 500 });
  return NextResponse.json({ content: data });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req);
  if (!token) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  const client = createAuthedClient(token);
  const { data: { user } } = await client.auth.getUser();
  if (!user) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  const { id } = await params;
  const { error } = await client.from("contents").delete().eq("id", id);

  if (error) return NextResponse.json({ error: "삭제 실패" }, { status: 500 });
  return NextResponse.json({ success: true });
}
