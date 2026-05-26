import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processMessage } from "@/lib/claude";

export async function POST(req: NextRequest) {
  try {
    const { message, instagramId = "demo_user_001", username = "usuario_demo" } = await req.json();
    if (!message) return NextResponse.json({ error: "message required" }, { status: 400 });

    let customer = await prisma.customer.findUnique({ where: { instagramId } });
    if (!customer) {
      customer = await prisma.customer.create({
        data: { instagramId, username, name: username },
      });
    }

    let conversation = await prisma.conversation.findFirst({
      where: { customerId: customer.id, status: "active" },
      orderBy: { updatedAt: "desc" },
    });
    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: { customerId: customer.id, status: "active" },
      });
    }

    await prisma.message.create({
      data: { conversationId: conversation.id, role: "user", content: message },
    });
    await prisma.conversation.update({ where: { id: conversation.id }, data: { updatedAt: new Date() } });

    const history = await prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { timestamp: "asc" },
      take: 20,
    });

    const historyForClaude = history.slice(0, -1).map((m: { role: string; content: string }) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    const reply = await processMessage(message, historyForClaude, customer.id);

    await prisma.message.create({
      data: { conversationId: conversation.id, role: "assistant", content: reply },
    });

    return NextResponse.json({ reply, conversationId: conversation.id, customerId: customer.id });
  } catch (err) {
    console.error("Demo error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { instagramId = "demo_user_001" } = await req.json().catch(() => ({}));
  const customer = await prisma.customer.findUnique({ where: { instagramId } });
  if (customer) {
    const convs = await prisma.conversation.findMany({ where: { customerId: customer.id } });
    for (const conv of convs) {
      await prisma.message.deleteMany({ where: { conversationId: conv.id } });
    }
    await prisma.conversation.deleteMany({ where: { customerId: customer.id } });
  }
  return NextResponse.json({ ok: true });
}
