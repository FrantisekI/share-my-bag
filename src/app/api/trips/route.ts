import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { CATEGORIES } from "@/lib/categories";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const fromCountry = searchParams.get("from");
  const toCountry = searchParams.get("to");
  const category = searchParams.get("category");
  const maxPrice = Number(searchParams.get("maxPrice") ?? 0);
  const minKg = Number(searchParams.get("minKg") ?? 0);
  const departureFrom = searchParams.get("departureFrom");
  const departureTo = searchParams.get("departureTo");
  const sort = searchParams.get("sort");
  const trips = await prisma.trip.findMany({
    where: {
      status: "OPEN",
      ...(fromCountry ? { fromCountry } : {}),
      ...(toCountry ? { toCountry } : {}),
      ...(maxPrice > 0 ? { pricePerKgCents: { lte: Math.round(maxPrice * 100) } } : {}),
      ...(minKg > 0 ? { remainingKg: { gte: minKg } } : {}),
      ...(departureFrom || departureTo
        ? {
            departureDate: {
              ...(departureFrom ? { gte: new Date(departureFrom) } : {}),
              ...(departureTo ? { lte: new Date(`${departureTo}T23:59:59.999Z`) } : {}),
            },
          }
        : {}),
    },
    include: { traveler: { select: { id: true, name: true } } },
    orderBy: sort === "price" ? { pricePerKgCents: "asc" } : { departureDate: "asc" },
  });
  return NextResponse.json(
    trips.filter((trip) => {
      if (!category) return true;
      try {
        return !(JSON.parse(trip.prohibited) as string[]).includes(category);
      } catch {
        return !CATEGORIES.some((entry) => entry.key === category);
      }
    }),
  );
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to post a trip." }, { status: 401 });
  try {
    const body = await request.json();
    const departureDate = new Date(body.departureDate);
    const arrivalDate = new Date(body.arrivalDate);
    const pricePerKgCents = Math.round(Number(body.pricePerKg) * 100);
    const totalSpareKg = Number(body.totalSpareKg);
    const prohibited = Array.isArray(body.prohibited)
      ? body.prohibited.filter((value: unknown) =>
          CATEGORIES.some((category) => category.key === value),
        )
      : [];
    if (
      !body.fromCountry ||
      !body.fromCity ||
      !body.toCity ||
      !Number.isFinite(departureDate.getTime()) ||
      !Number.isFinite(arrivalDate.getTime()) ||
      arrivalDate < departureDate ||
      pricePerKgCents < 1 ||
      totalSpareKg <= 0 ||
      !Number.isFinite(totalSpareKg)
    ) {
      return NextResponse.json({ error: "Check the trip details and try again." }, { status: 400 });
    }
    const trip = await prisma.trip.create({
      data: {
        travelerId: session.id,
        fromCountry: String(body.fromCountry),
        fromCity: String(body.fromCity).trim(),
        toCountry: String(body.toCountry ?? "IE"),
        toCity: String(body.toCity).trim(),
        flightNumber: body.flightNumber ? String(body.flightNumber).trim() : null,
        airline: body.airline ? String(body.airline).trim() : null,
        departureDate,
        arrivalDate,
        pricePerKgCents,
        totalSpareKg,
        remainingKg: totalSpareKg,
        prohibited: JSON.stringify(prohibited),
        notes: String(body.notes ?? "").trim(),
      },
    });
    return NextResponse.json({ trip }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not post this trip." }, { status: 500 });
  }
}
