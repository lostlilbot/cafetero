import { NextResponse } from "next/server";
import {
  addMessage,
  listMessages,
  markMessagesRead,
  getOrder,
} from "@/lib/db";
import type { SenderType, Lang } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Body {
  order_id: string;
  sender_type: SenderType;
  sender_name: string;
  text_content: string;
  lang?: Lang;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("order_id");
  if (!orderId) {
    return NextResponse.json({ error: "order_id requerido" }, { status: 400 });
  }
  const order = getOrder(orderId);
  if (!order) {
    return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 });
  }
  const messages = listMessages(orderId);
  return NextResponse.json({ messages });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;
    if (!body.order_id || !body.text_content || !body.text_content.trim()) {
      return NextResponse.json({ error: "Faltan datos." }, { status: 400 });
    }
    const order = getOrder(body.order_id);
    if (!order) {
      return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 });
    }
    const msg = addMessage({
      order_id: body.order_id,
      sender_type: body.sender_type,
      sender_name: body.sender_name || (body.sender_type === "client" ? "Cliente" : "Barista"),
      text_content: body.text_content.trim(),
    });
    markMessagesRead(body.order_id, body.sender_type);
    return NextResponse.json({ message: msg }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Error al enviar." }, { status: 500 });
  }
}
