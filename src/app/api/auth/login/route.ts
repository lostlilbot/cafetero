/**
 * Gmail-based Staff Login (Google OAuth 2.0)
 * Only allow-listed Gmail addresses (CAFETERO_ADMIN_EMAILS) become admin/staff.
 * Other Gmail users are rejected at the callback stage.
 */
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const REDIRECT_URI =
  process.env.GOOGLE_REDIRECT_URI ||
  (process.env.APP_URL ? `${process.env.APP_URL}/api/auth/callback` : "http://localhost:3000/api/auth/callback");

export function GET() {
  if (!CLIENT_ID) {
    return NextResponse.json(
      { error: "Google OAuth no configurado (GOOGLE_CLIENT_ID)." },
      { status: 500 }
    );
  }
  const scope = encodeURIComponent("openid email profile");
  const url =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({
      client_id: CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      response_type: "code",
      scope,
      access_type: "online",
      prompt: "select_account",
    });
  return NextResponse.redirect(url);
}
