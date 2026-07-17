import { NextResponse } from "next/server";
import { createOrder, getOrder, listOrders, updateOrderStatus } from "@/lib/db";
import { validatePickup } from "@/lib/schedule";
import type { OrderItem, Lang } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Body {
  client_id?: string | null;
  client_name: string;
  client_phone?: string;
  items: OrderItem[];
  order_type: "immediate" | "scheduled";
  pickup_datetime?: string | null;
  comments?: string;
  lang?: Lang;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") as any;
  const orders = status ? listOrders({ status }) : listOrders();
  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;
    const lang: Lang = body.lang === "en" ? "en" : "es";

    if (!body.client_name || !body.client_name.trim()) {
      return NextResponse.json({ error: "Nombre requerido." }, { status: 400 });
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Carrito vacío." }, { status: 400 });
    }
    if (body.order_type === "scheduled") {
      if (!body.pickup_datetime) {
        return NextResponse.json({ error: "Fecha requerida." }, { status: 400 });
      }
      const v = validatePickup(body.pickup_datetime, lang);
      if (!v.ok) {
        return NextResponse.json({ error: v.reason }, { status: 400 });
      }
    }

    const order = createOrder({
      client_id: body.client_id ?? null,
      client_name: body.client_name.trim(),
      client_phone: body.client_phone?.trim() || "",
      items: body.items,
      order_type: body.order_type,
      pickup_datetime: body.order_type === "scheduled" ? body.pickup_datetime! : null,
      comments: body.comments?.trim() || "",
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Error al crear pedido." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { id: string; status: any };
    if (!body.id || !body.status) {
      return NextResponse.json({ error: "Faltan datos." }, { status: 400 });
    }
    const order = updateOrderStatus(body.id, body.status);
    if (!order) {
      return NextResponse.json({ error: "No encontrado." }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (err) {
    return NextResponse.json({ error: "Error." }, { status: 500 });
  }
}
