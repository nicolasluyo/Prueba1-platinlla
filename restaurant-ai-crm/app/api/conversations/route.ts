import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = 20;

  const [conversations, total] = await Promise.all([
    prisma.conversation.findMany({
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        customer: true,
        messages: { orderBy: { timestamp: "desc" }, take: 1 },
        _count: { select: { messages: true } },
      },
    }),
    prisma.conversation.count(),
  ]);

  return NextResponse.json({ conversations, total, page, pages: Math.ceil(total / limit) });
}
