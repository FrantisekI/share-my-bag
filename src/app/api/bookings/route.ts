import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { validateBookingCapacity } from "@/lib/bookings";
import { CATEGORIES } from "@/lib/categories";
import { quote } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";

function parseProhibited(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    const body = await request.json();
    const category = String(body.category ?? "");
    const weightKg = Number(body.weightKg);
    const description = String(body.itemDescription ?? "").trim();
    if (!CATEGORIES.some((entry) => entry.key === category) || !description) {
      return NextResponse.json({ error: "Add an item description and category." }, { status: 400 });
    }
    if (body.requestId) {
      const [wanted, trip] = await Promise.all([
        prisma.request.findUnique({ where: { id: String(body.requestId) } }),
        prisma.trip.findUnique({ where: { id: String(body.tripId) } }),
      ]);
      if (!wanted || wanted.status !== "OPEN" || !trip || trip.status !== "OPEN") {
        return NextResponse.json({ error: "This request or trip is no longer available." }, { status: 404 });
      }
      if (wanted.shopperId === session.id) {
        return NextResponse.json({ error: "You cannot make an offer on your own request." }, { status: 403 });
      }
      if (trip.travelerId !== session.id || trip.fromCountry !== wanted.itemCountry) {
        return NextResponse.json({ error: "Choose one of your open trips from the item's country." }, { status: 400 });
      }
      if (category !== wanted.category || weightKg > wanted.estWeightKg) {
        return NextResponse.json({ error: "Match the requested item category and estimated weight." }, { status: 400 });
      }
      const pricePerKgCents = Math.round(Number(body.pricePerKg) * 100);
      if (pricePerKgCents <= 0 || pricePerKgCents > wanted.maxPricePerKgCents) {
        return NextResponse.json({ error: "Your price must fit the shopper's maximum." }, { status: 400 });
      }
      validateBookingCapacity({
        category,
        weightKg,
        remainingKg: trip.remainingKg,
        prohibited: parseProhibited(trip.prohibited),
      });
      const price = quote(weightKg, pricePerKgCents);
      const booking = await prisma.booking.create({
        data: {
          tripId: trip.id,
          shopperId: wanted.shopperId,
          travelerId: session.id,
          requestId: wanted.id,
          itemDescription: description,
          category,
          weightKg,
          pricePerKgCents,
          ...price,
          initiatedBy: "TRAVELER",
        },
      });
      return NextResponse.json({ booking }, { status: 201 });
    }

    const trip = await prisma.trip.findUnique({ where: { id: String(body.tripId ?? "") } });
    if (!trip || trip.status !== "OPEN") {
      return NextResponse.json({ error: "This trip is no longer available." }, { status: 404 });
    }
    if (trip.travelerId === session.id) {
      return NextResponse.json({ error: "You cannot book your own trip." }, { status: 403 });
    }
    validateBookingCapacity({
      category,
      weightKg,
      remainingKg: trip.remainingKg,
      prohibited: parseProhibited(trip.prohibited),
    });
    const price = quote(weightKg, trip.pricePerKgCents);
    const booking = await prisma.booking.create({
      data: {
        tripId: trip.id,
        shopperId: session.id,
        travelerId: trip.travelerId,
        itemDescription: description,
        category,
        weightKg,
        pricePerKgCents: trip.pricePerKgCents,
        ...price,
        initiatedBy: "SHOPPER",
      },
    });
    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create this booking." },
      { status: 400 },
    );
  }
}
