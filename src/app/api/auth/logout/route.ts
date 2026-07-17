import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("cafetero_session", "", { path: "/", maxAge: 0 });
  return res;
}
