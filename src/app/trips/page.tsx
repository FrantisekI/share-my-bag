import Link from "next/link";
import { CountrySelect } from "@/components/site";
import { CategorySelect, TripCard } from "@/components/listings";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Search = Record<string, string | string[] | undefined>;

export default async function TripsPage({ searchParams }: { searchParams: Search }) {
  const from = value(searchParams.from);
  const to = value(searchParams.to);
  const category = value(searchParams.category);
  const maxPrice = Number(value(searchParams.maxPrice) ?? 0);
  const minKg = Number(value(searchParams.minKg) ?? 0);
  const sort = value(searchParams.sort) ?? "date";
  const departureFrom = value(searchParams.departureFrom);
  const departureTo = value(searchParams.departureTo);
  const trips = await prisma.trip.findMany({
    where: {
      status: "OPEN",
      ...(from ? { fromCountry: from } : {}),
      ...(to ? { toCountry: to } : {}),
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
    include: { traveler: { select: { name: true } } },
    orderBy: sort === "price" ? { pricePerKgCents: "asc" } : { departureDate: "asc" },
  });
  const filtered = trips.filter((trip) => {
    if (!category) return true;
    return !parseProhibited(trip.prohibited).includes(category);
  });

  return (
    <main className="page-main">
      <div className="container">
        <div className="page-intro">
          <span className="eyebrow">A little space, a long way</span>
          <h1>Find a trip to Ireland</h1>
          <p>Browse travelers with room in their bags. Find the route, timing and price that work for you.</p>
        </div>
        <form action="/trips" className="filter-panel">
          <div className="filter-grid">
            <label className="filter-field">Flying from<CountrySelect name="from" defaultValue={from ?? ""} anyCountry /></label>
            <label className="filter-field">Arriving in<CountrySelect name="to" defaultValue={to ?? ""} anyCountry /></label>
            <label className="filter-field">Departure after<input className="field-input" type="date" name="departureFrom" defaultValue={departureFrom} /></label>
            <label className="filter-field">Departure before<input className="field-input" type="date" name="departureTo" defaultValue={departureTo} /></label>
            <label className="filter-field">Max price / kg (€)<input className="field-input" type="number" name="maxPrice" min="1" step=".5" placeholder="Any price" defaultValue={value(searchParams.maxPrice)} /></label>
            <label className="filter-field">Minimum spare kg<input className="field-input" type="number" name="minKg" min=".1" step=".1" placeholder="Any space" defaultValue={value(searchParams.minKg)} /></label>
            <label className="filter-field">Category to send<CategorySelect defaultValue={category} /></label>
            <label className="filter-field">Sort by<select className="field-select" name="sort" defaultValue={sort}><option value="date">Soonest departure</option><option value="price">Lowest price</option></select></label>
          </div>
          <div className="filter-actions">
            <button className="button button-dark button-small" type="submit">Show matching trips <span>↗</span></button>
            <Link className="text-link" href="/trips">Clear filters</Link>
          </div>
        </form>
        <div className="listing-head"><span><strong>{filtered.length}</strong> trips with space to share</span><Link className="text-link" href="/requests">Looking for requests? <span>→</span></Link></div>
        {filtered.length ? (
          <div className="listing-grid">{filtered.map((trip) => <TripCard key={trip.id} trip={trip} />)}</div>
        ) : (
          <div className="empty-state"><h3>No trips match just yet</h3><p>Try changing your filters or check back soon — more travelers are on their way.</p><Link className="button button-primary button-small" href="/trips/new">Post a trip</Link></div>
        )}
      </div>
    </main>
  );
}

function value(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseProhibited(value: string) {
  try {
    return JSON.parse(value) as string[];
  } catch {
    return [];
  }
}
