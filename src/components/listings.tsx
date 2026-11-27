import Link from "next/link";
import { CATEGORIES, categoryLabel } from "@/lib/categories";
import { countryFlag, countryName } from "@/lib/countries";
import { formatEuro } from "@/lib/pricing";

export function CategorySelect({
  name = "category",
  defaultValue,
}: {
  name?: string;
  defaultValue?: string;
}) {
  return (
    <select className="field-select" name={name} defaultValue={defaultValue ?? ""}>
      {!defaultValue && <option value="">Any category</option>}
      {CATEGORIES.map((category) => (
        <option value={category.key} key={category.key}>{category.label}</option>
      ))}
    </select>
  );
}

export function TripCard({
  trip,
}: {
  trip: {
    id: string;
    fromCountry: string;
    fromCity: string;
    toCountry: string;
    toCity: string;
    departureDate: Date;
    arrivalDate: Date;
    pricePerKgCents: number;
    remainingKg: number;
    prohibited: string;
    traveler: { name: string };
  };
}) {
  const prohibited = parseList(trip.prohibited);
  return (
    <Link className="trip-card" href={`/trips/${trip.id}`}>
      <div className="card-topline">
        <span>{countryFlag(trip.fromCountry)} {countryName(trip.fromCountry)} · {formatDate(trip.departureDate)}</span>
        <span className="status-pill">Open</span>
      </div>
      <div className="card-route">{trip.fromCity}<span>→</span>{trip.toCity}, {countryName(trip.toCountry)}</div>
      <div className="card-meta">
        <span>Arrives {formatDate(trip.arrivalDate)}</span>
        <span>Traveler <strong>{trip.traveler.name}</strong></span>
      </div>
      {prohibited.length > 0 && (
        <div className="pill-row">
          <span className="pill">Doesn’t carry</span>
          {prohibited.slice(0, 3).map((key) => <span className="pill pill-warm" key={key}>{categoryLabel(key)}</span>)}
          {prohibited.length > 3 && <span className="pill">+{prohibited.length - 3}</span>}
        </div>
      )}
      <div className="card-bottom">
        <span className="muted" style={{ fontSize: 11 }}>✦ {trip.remainingKg} kg available</span>
        <span className="price-strong">{formatEuro(trip.pricePerKgCents)}<small> / kg</small></span>
      </div>
    </Link>
  );
}

export function RequestCard({
  request,
}: {
  request: {
    id: string;
    title: string;
    category: string;
    itemCountry: string;
    deliverCity: string;
    deliverCountry: string;
    estWeightKg: number;
    maxPricePerKgCents: number;
    neededBy: Date;
    shopper: { name: string };
  };
}) {
  return (
    <Link className="request-card" href={`/requests/${request.id}`}>
      <div className="card-topline">
        <span>{countryFlag(request.itemCountry)} From {countryName(request.itemCountry)}</span>
        <span className="pill">{categoryLabel(request.category)}</span>
      </div>
      <h2 className="card-route">{request.title}</h2>
      <div className="card-meta">
        <span>Deliver to <strong>{request.deliverCity}, {countryName(request.deliverCountry)}</strong></span>
        <span>Needed by {formatDate(request.neededBy)}</span>
      </div>
      <div className="card-bottom">
        <span className="muted" style={{ fontSize: 11 }}>{request.estWeightKg} kg · {request.shopper.name}</span>
        <span className="price-strong">{formatEuro(request.maxPricePerKgCents)}<small> / kg max</small></span>
      </div>
    </Link>
  );
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-IE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function parseList(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}
