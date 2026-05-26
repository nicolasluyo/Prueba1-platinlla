import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./prisma/dev.db" });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  console.log("🌱 Seeding demo data...");

  const customers = [
    { instagramId: "ig_001", username: "maria_garcia", name: "María García" },
    { instagramId: "ig_002", username: "carlos_lopez", name: "Carlos López" },
    { instagramId: "ig_003", username: "ana_martinez", name: "Ana Martínez" },
  ];

  for (const c of customers) {
    await prisma.customer.upsert({
      where: { instagramId: c.instagramId },
      update: {},
      create: c,
    });
  }

  const allCustomers = await prisma.customer.findMany();

  for (const customer of allCustomers) {
    const existing = await prisma.conversation.count({ where: { customerId: customer.id } });
    if (existing > 0) continue;

    const conv = await prisma.conversation.create({
      data: { customerId: customer.id, status: "active" },
    });

    await prisma.message.createMany({
      data: [
        { conversationId: conv.id, role: "user", content: "Hola! ¿Tienen disponibilidad para este viernes?" },
        { conversationId: conv.id, role: "assistant", content: "¡Hola! Soy Kiosco Assistant 🌟 Claro que sí, tenemos disponibilidad el viernes. ¿Para cuántas personas y a qué hora?" },
        { conversationId: conv.id, role: "user", content: "Para 4 personas, a las 21:00" },
        { conversationId: conv.id, role: "assistant", content: "Perfecto! Tenemos disponibilidad el viernes a las 21:00 para 4 personas. ¿Me confirmas tu nombre para hacer la reserva?" },
      ],
    });
  }

  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];

  await prisma.reservation.createMany({
    data: [
      { name: "María García", date: today, time: "21:00", partySize: 4, phone: "+34 600 111 222", status: "confirmed", customerId: allCustomers[0]?.id },
      { name: "Carlos López", date: tomorrow, time: "20:00", partySize: 2, phone: "+34 600 333 444", status: "confirmed", notes: "Aniversario" },
      { name: "Ana Martínez", date: tomorrow, time: "21:30", partySize: 6, phone: "+34 600 555 666", status: "confirmed", notes: "Cumpleaños, sin gluten" },
      { name: "Roberto Pérez", date: nextWeek, time: "13:00", partySize: 3, status: "confirmed" },
      { name: "Laura Sánchez", date: today, time: "14:00", partySize: 2, status: "completed" },
      { name: "Juan Rodríguez", date: today, time: "20:30", partySize: 5, status: "cancelled", notes: "Canceló por enfermedad" },
    ],
  });

  console.log("✅ Seed complete!");
  await prisma.$disconnect();
}

main().catch(console.error);
