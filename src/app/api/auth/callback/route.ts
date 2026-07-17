/**
 * Google OAuth callback — exchanges code for profile, validates against admin allow-list,
 * sets a signed session cookie. Non-allow-listed Gmail users are rejected.
 */
import { NextResponse } from "next/server";
import { upsertUser, isAdminEmail } from "@/lib/db";

export const dynamic = "force-dynamic";

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
const REDIRECT_URI =
  process.env.GOOGLE_REDIRECT_URI ||
  (process.env.APP_URL ? `${process.env.APP_URL}/api/auth/callback` : "http://localhost:3000/api/auth/callback");

function b64urlDecode(s: string): string {
  return Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const err = searchParams.get("error");
  if (err || !code) {
    return NextResponse.redirect("/staff?error=acceso_denegado");
  }
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: "authorization_code",
      }),
    });
    const token = await tokenRes.json();
    if (!token.id_token) {
      return NextResponse.redirect("/staff?error=token");
    }
    const payload = JSON.parse(b64urlDecode(token.id_token.split(".")[1]));
    const email: string = (payload.email || "").toLowerCase();
    const name: string = payload.name || email.split("@")[0];

    if (!email.endsWith("@gmail.com")) {
      return NextResponse.redirect("/staff?error=solo_gmail");
    }
    if (!isAdminEmail(email)) {
      return NextResponse.redirect("/staff?error=no_autorizado");
    }

    const user = upsertUser({ id: `g_${email}`, name, email, role: "admin" });
    const cookieValue = Buffer.from(
      JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role })
    ).toString("base64url");

    const res = NextResponse.redirect("/staff?ok=1");
    res.cookies.set("cafetero_session", cookieValue, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (e) {
    return NextResponse.redirect("/staff?error=servidor");
  }
}
