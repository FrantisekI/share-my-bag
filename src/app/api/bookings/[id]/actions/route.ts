import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  canTransition,
  transition,
  type BookingAction,
  type BookingRole,
  type BookingStatus,
} from "@/lib/bookings";
import { refund, releaseFunds, createCheckout } from "@/lib/payments";
import { prisma } from "@/lib/prisma";

const actions: BookingAction[] = ["ACCEPT", "DECLINE", "CANCEL", "PAY", "DELIVER", "COMPLETE"];

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const action = String(body.action ?? "") as BookingAction;
  if (!actions.includes(action)) {
    return NextResponse.json({ error: "Unknown booking action." }, { status: 400 });
  }
  try {
    const updated = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: params.id },
        include: { trip: true },
      });
      if (!booking) throw new Error("Booking not found.");
      const actorRole: BookingRole =
        booking.shopperId === session.id
          ? "SHOPPER"
          : booking.travelerId === session.id
            ? "TRAVELER"
            : (() => {
                throw new Error("You are not part of this booking.");
              })();
      const bookingState = {
        status: booking.status as BookingStatus,
        initiatedBy: booking.initiatedBy as BookingRole,
      };
      if (!canTransition(bookingState, action, actorRole)) {
        throw new Error("That action is not allowed for this booking.");
      }
      if (action === "ACCEPT") {
        let prohibited: string[] = [];
        try {
          prohibited = JSON.parse(booking.trip.prohibited) as string[];
        } catch {}
        if (booking.requestId) {
          const wanted = await tx.request.findUnique({ where: { id: booking.requestId } });
          if (!wanted || wanted.status !== "OPEN") {
            throw new Error("This request has already been fulfilled or closed.");
          }
        }
        if (
          prohibited.includes(booking.category) ||
          booking.weightKg > booking.trip.remainingKg
        ) {
          throw new Error("This trip no longer has enough suitable luggage space.");
        }
        await tx.trip.update({
          where: { id: booking.tripId },
          data: {
            remainingKg: { decrement: booking.weightKg },
            ...(booking.weightKg >= booking.trip.remainingKg ? { status: "CLOSED" } : {}),
          },
        });
      }
      if (action === "CANCEL" && ["ACCEPTED", "PAID"].includes(booking.status)) {
        await tx.trip.update({
          where: { id: booking.tripId },
          data: { remainingKg: { increment: booking.weightKg }, status: "OPEN" },
        });
        if (booking.requestId) {
          await tx.request.update({
            where: { id: booking.requestId },
            data: { status: "OPEN" },
          });
        }
        if (booking.status === "PAID") await refund(booking.id, booking.totalCents);
      }
      if (action === "PAY") await createCheckout(booking.id, booking.totalCents);
      if (action === "COMPLETE") await releaseFunds(booking.id, booking.subtotalCents);
      const status = transition(bookingState, action, actorRole);
      const result = await tx.booking.update({
        where: { id: booking.id },
        data: { status },
      });
      if (action === "ACCEPT" && booking.requestId) {
        await tx.request.update({
          where: { id: booking.requestId },
          data: { status: "FULFILLED" },
        });
      }
      return result;
    });
    return NextResponse.json({ booking: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not update this booking." },
      { status: 400 },
    );
  }
}
