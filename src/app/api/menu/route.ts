import { NextResponse } from "next/server";
import { upsertMenuItem, deleteMenuItem } from "@/lib/db";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (!body.id || !body.name_es || body.price_hnl == null) {
      return NextResponse.json({ error: "Faltan datos." }, { status: 400 });
    }
    upsertMenuItem({
      id: String(body.id),
      category: body.category || "espresso",
      name_es: String(body.name_es),
      name_en: String(body.name_en || body.name_es),
      description_es: String(body.description_es || ""),
      description_en: String(body.description_en || ""),
      price_hnl: Number(body.price_hnl),
      available: Number(body.available ?? 1),
      image_emoji: String(body.image_emoji || "☕"),
      customization_options: JSON.stringify(body.customization_options || []),
      sort_order: Number(body.sort_order || 0),
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id requerido" }, { status: 400 });
  deleteMenuItem(id);
  return NextResponse.json({ ok: true });
}
