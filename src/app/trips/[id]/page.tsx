import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiForm, PriceQuotePreview } from "@/components/site-actions";
import { CategorySelect, formatDate, parseList } from "@/components/listings";
import { countryFlag, countryName } from "@/lib/countries";
import { categoryLabel } from "@/lib/categories";
import { formatEuro } from "@/lib/pricing";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TripDetailPage({ params }: { params: { id: string } }) {
  const trip = await prisma.trip.findUnique({
    where: { id: params.id },
    include: { traveler: { select: { id: true, name: true } } },
  });
  if (!trip || trip.status !== "OPEN") notFound();
  const prohibited = parseList(trip.prohibited);
  const session = await getSession();
  const isTraveler = session?.id === trip.travelerId;
  return (
    <main className="page-main"><div className="container">
      <div className="page-intro"><Link className="text-link" href="/trips">← All trips</Link></div>
      <div className="detail-grid">
        <section>
          <span className="eyebrow">{countryFlag(trip.fromCountry)} {countryName(trip.fromCountry)} → {countryName(trip.toCountry)}</span>
          <h1 className="detail-title">{trip.fromCity} to {trip.toCity}</h1>
          <div className="content-panel">
            <div className="detail-row"><span>Traveler</span><strong>{trip.traveler.name}</strong></div>
            <div className="detail-row"><span>Departure</span><strong>{formatDate(trip.departureDate)}</strong></div>
            <div className="detail-row"><span>Arrival</span><strong>{formatDate(trip.arrivalDate)}</strong></div>
            {trip.airline && <div className="detail-row"><span>Airline</span><strong>{trip.airline}{trip.flightNumber ? ` · ${trip.flightNumber}` : ""}</strong></div>}
            <div className="detail-row"><span>Space available</span><strong>{trip.remainingKg} kg of {trip.totalSpareKg} kg</strong></div>
            <div className="detail-row"><span>Price per kg</span><strong>{formatEuro(trip.pricePerKgCents)}</strong></div>
            {trip.notes && <div className="detail-section"><h2>A note from {trip.traveler.name.split(" ")[0]}</h2><p>{trip.notes}</p></div>}
            <div className="detail-section"><h2>Items I can’t carry</h2>
              {prohibited.length ? <div className="pill-row">{prohibited.map((key) => <span className="pill pill-warm" key={key}>{categoryLabel(key)}</span>)}</div> : <p>No categories listed. Please ask before booking if you’re unsure.</p>}
            </div>
          </div>
        </section>
        <aside className="form-card">
          <h2>Book luggage space</h2>
          <p>Tell {trip.traveler.name.split(" ")[0]} what you’d like to send. They’ll review your request before you pay.</p>
          {isTraveler ? <div className="alert">This is your trip. Share the link with shoppers, or browse requests that match your route.</div> : session ? (
            <ApiForm endpoint="/api/bookings" redirectTo={(result) => `/bookings/${(result.booking as { id: string }).id}`} submitLabel="Request this space" className="form-fields">
              <input type="hidden" name="tripId" value={trip.id} />
              <label className="form-label full">What are you sending?<input className="field-input" name="itemDescription" placeholder="e.g. skincare from home" required /></label>
              <label className="form-label full">Category<CategorySelect defaultValue="clothing" /></label>
              <div className="full"><PriceQuotePreview pricePerKgCents={trip.pricePerKgCents} /></div>
              <p className="muted full" style={{ fontSize: 10 }}>The traveler must accept before you can pay. A 3% service fee is shown in your quote.</p>
            </ApiForm>
          ) : (
            <div className="alert">Please <Link href={`/login?next=/trips/${trip.id}`}><strong>log in</strong></Link> or <Link href="/signup"><strong>create an account</strong></Link> to request this trip.</div>
          )}
          <div className="fee-breakdown"><div className="detail-row"><span>Space remaining</span><strong>{trip.remainingKg} kg</strong></div></div>
        </aside>
      </div>
    </div></main>
  );
}
