import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processMessage } from "@/lib/claude";
import { sendInstagramMessage } from "@/lib/instagram";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.INSTAGRAM_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.object !== "instagram") {
      return NextResponse.json({ status: "ignored" });
    }

    for (const entry of body.entry ?? []) {
      for (const messaging of entry.messaging ?? []) {
        if (!messaging.message || messaging.message.is_echo) continue;

        const senderId = messaging.sender.id as string;
        const messageText = messaging.message.text as string;
        if (!messageText) continue;

        await handleIncomingMessage(senderId, messageText);
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

async function handleIncomingMessage(instagramId: string, messageText: string) {
  let customer = await prisma.customer.findUnique({ where: { instagramId } });
  if (!customer) {
    customer = await prisma.customer.create({
      data: { instagramId, username: instagramId, name: null },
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
    data: { conversationId: conversation.id, role: "user", content: messageText },
  });

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { updatedAt: new Date() },
  });

  const history = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { timestamp: "asc" },
    take: 20,
  });

  const historyForClaude = history.slice(0, -1).map((m: { role: string; content: string }) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const reply = await processMessage(messageText, historyForClaude, customer.id);

  await prisma.message.create({
    data: { conversationId: conversation.id, role: "assistant", content: reply },
  });

  await sendInstagramMessage(instagramId, reply);
}
