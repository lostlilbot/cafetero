import { cookies } from "next/headers";
import type { UserRow } from "@/db";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "client" | "staff" | "admin";
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const raw = store.get("cafetero_session")?.value;
  if (!raw) return null;
  try {
    const u = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    if (!u?.id) return null;
    return u as SessionUser;
  } catch {
    return null;
  }
}

/** Reads the persistent client identity stored in a cookie (guest or registered). */
export async function getClientSession(): Promise<{ id: string; name: string; phone: string } | null> {
  const store = await cookies();
  const raw = store.get("cafetero_client")?.value;
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}
