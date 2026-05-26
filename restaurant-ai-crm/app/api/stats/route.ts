import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [
    totalConversations,
    activeConversations,
    totalMessages,
    totalReservations,
    confirmedReservations,
    cancelledReservations,
    totalCustomers,
    recentReservations,
    recentMessages,
  ] = await Promise.all([
    prisma.conversation.count(),
    prisma.conversation.count({ where: { status: "active" } }),
    prisma.message.count(),
    prisma.reservation.count(),
    prisma.reservation.count({ where: { status: "confirmed" } }),
    prisma.reservation.count({ where: { status: "cancelled" } }),
    prisma.customer.count(),
    prisma.reservation.findMany({
      orderBy: { createdAt: "desc" },
      take: 7,
      select: { createdAt: true, status: true },
    }),
    prisma.message.findMany({
      where: { role: "user" },
      orderBy: { timestamp: "desc" },
      take: 7,
      select: { timestamp: true },
    }),
  ]);

  const agentMessages = await prisma.message.count({ where: { role: "assistant" } });
  const userMessages = await prisma.message.count({ where: { role: "user" } });

  // Build daily activity for last 7 days
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split("T")[0];
  });

  const dailyMessages = days.map((day) => ({
    day: day.slice(5),
    messages: recentMessages.filter((m: { timestamp: Date }) => m.timestamp.toISOString().startsWith(day)).length,
    reservations: recentReservations.filter((r: { createdAt: Date }) => r.createdAt.toISOString().startsWith(day)).length,
  }));

  return NextResponse.json({
    totalConversations,
    activeConversations,
    totalMessages,
    totalReservations,
    confirmedReservations,
    cancelledReservations,
    totalCustomers,
    agentMessages,
    userMessages,
    dailyActivity: dailyMessages,
    responseRate: userMessages > 0 ? Math.round((agentMessages / userMessages) * 100) : 0,
  });
}
