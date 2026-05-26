import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const reservation = await prisma.reservation.update({
    where: { id },
    data: {
      status: body.status,
      notes: body.notes,
      date: body.date,
      time: body.time,
      partySize: body.partySize,
    },
  });
  return NextResponse.json(reservation);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.reservation.update({ where: { id }, data: { status: "cancelled" } });
  return NextResponse.json({ ok: true });
}
