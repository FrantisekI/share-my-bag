import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to send a message." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const text = String(body.body ?? "").trim();
  if (!text || text.length > 2000) {
    return NextResponse.json({ error: "Messages must be between 1 and 2,000 characters." }, { status: 400 });
  }
  const booking = await prisma.booking.findUnique({ where: { id: params.id } });
  if (!booking || ![booking.shopperId, booking.travelerId].includes(session.id)) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  const message = await prisma.message.create({
    data: { bookingId: booking.id, senderId: session.id, body: text },
  });
  return NextResponse.json({ message }, { status: 201 });
}
