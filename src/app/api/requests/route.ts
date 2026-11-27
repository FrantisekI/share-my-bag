import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { CATEGORIES } from "@/lib/categories";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const itemCountry = searchParams.get("itemCountry");
  const deliverCountry = searchParams.get("deliverCountry");
  const requests = await prisma.request.findMany({
    where: {
      status: "OPEN",
      ...(itemCountry ? { itemCountry } : {}),
      ...(deliverCountry ? { deliverCountry } : {}),
    },
    include: { shopper: { select: { id: true, name: true } } },
    orderBy: { neededBy: "asc" },
  });
  return NextResponse.json(requests);
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to post a request." }, { status: 401 });
  try {
    const body = await request.json();
    const estWeightKg = Number(body.estWeightKg);
    const maxPricePerKgCents = Math.round(Number(body.maxPricePerKg) * 100);
    const neededBy = new Date(body.neededBy);
    const category = String(body.category ?? "");
    if (
      !String(body.title ?? "").trim() ||
      !String(body.description ?? "").trim() ||
      !CATEGORIES.some((entry) => entry.key === category) ||
      !Number.isFinite(estWeightKg) ||
      estWeightKg <= 0 ||
      maxPricePerKgCents <= 0 ||
      !Number.isFinite(neededBy.getTime()) ||
      !body.itemCountry ||
      !body.deliverCity
    ) {
      return NextResponse.json({ error: "Check the request details and try again." }, { status: 400 });
    }
    const created = await prisma.request.create({
      data: {
        shopperId: session.id,
        title: String(body.title).trim(),
        description: String(body.description).trim(),
        itemUrl: body.itemUrl ? String(body.itemUrl).trim() : null,
        category,
        itemCountry: String(body.itemCountry),
        deliverCountry: String(body.deliverCountry ?? "IE"),
        deliverCity: String(body.deliverCity).trim(),
        estWeightKg,
        maxPricePerKgCents,
        neededBy,
      },
    });
    return NextResponse.json({ request: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not post this request." }, { status: 500 });
  }
}
