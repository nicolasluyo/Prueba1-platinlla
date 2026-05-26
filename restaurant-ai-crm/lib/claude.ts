import Anthropic from "@anthropic-ai/sdk";
import { RESTAURANT } from "./restaurant";
import { prisma } from "./prisma";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const tools: Anthropic.Tool[] = [
  {
    name: "get_menu",
    description: "Obtiene el menú completo del restaurante con precios y descripciones",
    input_schema: { type: "object" as const, properties: {}, required: [] },
  },
  {
    name: "check_availability",
    description: "Verifica disponibilidad para una reserva en fecha y hora específicas",
    input_schema: {
      type: "object" as const,
      properties: {
        date: { type: "string", description: "Fecha en formato YYYY-MM-DD" },
        time: { type: "string", description: "Hora en formato HH:MM" },
        party_size: { type: "number", description: "Número de personas" },
      },
      required: ["date", "time", "party_size"],
    },
  },
  {
    name: "create_reservation",
    description: "Crea una reserva para el cliente",
    input_schema: {
      type: "object" as const,
      properties: {
        name: { type: "string", description: "Nombre del cliente" },
        date: { type: "string", description: "Fecha en formato YYYY-MM-DD" },
        time: { type: "string", description: "Hora en formato HH:MM" },
        party_size: { type: "number", description: "Número de personas" },
        phone: { type: "string", description: "Teléfono de contacto" },
        notes: { type: "string", description: "Notas adicionales o alergias" },
        customer_id: { type: "string", description: "ID del cliente en el sistema" },
      },
      required: ["name", "date", "time", "party_size"],
    },
  },
  {
    name: "get_reservation",
    description: "Busca una reserva existente por nombre o teléfono",
    input_schema: {
      type: "object" as const,
      properties: {
        name: { type: "string", description: "Nombre del cliente" },
        phone: { type: "string", description: "Teléfono del cliente" },
      },
      required: [],
    },
  },
  {
    name: "cancel_reservation",
    description: "Cancela una reserva existente",
    input_schema: {
      type: "object" as const,
      properties: {
        reservation_id: { type: "string", description: "ID de la reserva a cancelar" },
      },
      required: ["reservation_id"],
    },
  },
];

async function executeTool(name: string, input: Record<string, unknown>, customerId?: string): Promise<string> {
  switch (name) {
    case "get_menu": {
      const menu = RESTAURANT.menu;
      return JSON.stringify({
        tapas: menu.tapas,
        principales: menu.principales,
        postres: menu.postres,
        bebidas: menu.bebidas,
      });
    }

    case "check_availability": {
      const { date, time, party_size } = input as { date: string; time: string; party_size: number };
      if (party_size > RESTAURANT.maxPartySize) {
        return JSON.stringify({ available: false, reason: `El máximo de personas por reserva es ${RESTAURANT.maxPartySize}` });
      }
      if (!RESTAURANT.reservationSlots.includes(time)) {
        return JSON.stringify({
          available: false,
          reason: "Horario no disponible",
          available_slots: RESTAURANT.reservationSlots,
        });
      }
      const existing = await prisma.reservation.count({
        where: { date, time, status: "confirmed" },
      });
      const available = existing < 5;
      return JSON.stringify({
        available,
        date,
        time,
        party_size,
        reason: available ? "Hay disponibilidad" : "No hay mesas disponibles para ese horario",
      });
    }

    case "create_reservation": {
      const { name, date, time, party_size, phone, notes } = input as {
        name: string; date: string; time: string; party_size: number; phone?: string; notes?: string;
      };
      const reservation = await prisma.reservation.create({
        data: {
          name,
          date,
          time,
          partySize: party_size,
          phone: phone ?? null,
          notes: notes ?? null,
          customerId: customerId ?? null,
          status: "confirmed",
        },
      });
      return JSON.stringify({
        success: true,
        reservation_id: reservation.id,
        message: `Reserva confirmada para ${name} el ${date} a las ${time} para ${party_size} personas.`,
      });
    }

    case "get_reservation": {
      const { name, phone } = input as { name?: string; phone?: string };
      const reservations = await prisma.reservation.findMany({
        where: {
          OR: [
            name ? { name: { contains: name } } : {},
            phone ? { phone } : {},
          ],
          status: { not: "cancelled" },
        },
        orderBy: { createdAt: "desc" },
        take: 3,
      });
      if (reservations.length === 0) {
        return JSON.stringify({ found: false, message: "No se encontraron reservas" });
      }
      return JSON.stringify({ found: true, reservations });
    }

    case "cancel_reservation": {
      const { reservation_id } = input as { reservation_id: string };
      await prisma.reservation.update({
        where: { id: reservation_id },
        data: { status: "cancelled" },
      });
      return JSON.stringify({ success: true, message: "Reserva cancelada correctamente" });
    }

    default:
      return JSON.stringify({ error: "Tool not found" });
  }
}

const SYSTEM_PROMPT = `Eres el asistente virtual de ${RESTAURANT.name}, un restaurante de cocina contemporánea.
Tu nombre es Kiosco Assistant y tu misión es atender a los clientes con amabilidad y eficiencia por Instagram Direct.

Información del restaurante:
- Nombre: ${RESTAURANT.name}
- Ubicación: ${RESTAURANT.location}
- Teléfono: ${RESTAURANT.phone}
- Instagram: ${RESTAURANT.instagram}

Horario:
${Object.entries(RESTAURANT.hours).map(([day, hours]) => `- ${day}: ${hours}`).join("\n")}

Puedes ayudar con:
1. Información sobre el menú y precios
2. Verificar disponibilidad y hacer reservas
3. Modificar o cancelar reservas existentes
4. Responder preguntas sobre el restaurante

Reglas:
- Responde siempre en el mismo idioma que el cliente
- Sé amable, cálido y profesional
- Para hacer una reserva necesitas: nombre, fecha, hora y número de personas
- Si faltan datos para la reserva, pídelos de forma natural
- Confirma siempre los detalles antes de crear la reserva
- Máximo de personas por reserva: ${RESTAURANT.maxPartySize}
- Mantén las respuestas concisas (máximo 3-4 párrafos para Instagram)`;

export async function processMessage(
  userMessage: string,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
  customerId?: string
): Promise<string> {
  const messages: Anthropic.MessageParam[] = conversationHistory.map((m) => ({
    role: m.role,
    content: m.content,
  }));
  messages.push({ role: "user", content: userMessage });

  let response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    tools,
    messages,
  });

  while (response.stop_reason === "tool_use") {
    const toolUseBlock = response.content.find((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
    if (!toolUseBlock) break;

    const toolResult = await executeTool(toolUseBlock.name, toolUseBlock.input as Record<string, unknown>, customerId);

    messages.push({ role: "assistant", content: response.content });
    messages.push({
      role: "user",
      content: [{ type: "tool_result", tool_use_id: toolUseBlock.id, content: toolResult }],
    });

    response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools,
      messages,
    });
  }

  const textBlock = response.content.find((b): b is Anthropic.TextBlock => b.type === "text");
  return textBlock?.text ?? "Lo siento, hubo un error. Por favor intenta de nuevo.";
}
