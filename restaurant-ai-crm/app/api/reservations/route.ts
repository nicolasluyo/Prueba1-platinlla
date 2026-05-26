import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = 20;

  const where = status ? { status } : {};
  const [reservations, total] = await Promise.all([
    prisma.reservation.findMany({
      where,
      orderBy: [{ date: "desc" }, { time: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
      include: { customer: true },
    }),
    prisma.reservation.count({ where }),
  ]);

  return NextResponse.json({ reservations, total, page, pages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const reservation = await prisma.reservation.create({
    data: {
      name: body.name,
      date: body.date,
      time: body.time,
      partySize: body.partySize,
      phone: body.phone ?? null,
      notes: body.notes ?? null,
      status: "confirmed",
    },
  });
  return NextResponse.json(reservation, { status: 201 });
}
