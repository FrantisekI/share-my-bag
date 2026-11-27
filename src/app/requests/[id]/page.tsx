import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiForm } from "@/components/site-actions";
import { CategorySelect, formatDate } from "@/components/listings";
import { categoryLabel } from "@/lib/categories";
import { countryFlag, countryName } from "@/lib/countries";
import { formatEuro } from "@/lib/pricing";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function RequestDetailPage({ params }: { params: { id: string } }) {
  const request = await prisma.request.findUnique({
    where: { id: params.id },
    include: { shopper: { select: { id: true, name: true } } },
  });
  if (!request || request.status !== "OPEN") notFound();
  const session = await getSession();
  const trips = session
    ? await prisma.trip.findMany({
        where: { travelerId: session.id, status: "OPEN", fromCountry: request.itemCountry },
        orderBy: { departureDate: "asc" },
      })
    : [];
  const ownRequest = session?.id === request.shopperId;
  return (
    <main className="page-main"><div className="container">
      <div className="page-intro"><Link className="text-link" href="/requests">← All requests</Link></div>
      <div className="detail-grid">
        <section>
          <span className="eyebrow">{countryFlag(request.itemCountry)} Wanted from {countryName(request.itemCountry)}</span>
          <h1 className="detail-title">{request.title}</h1>
          <div className="content-panel">
            <div className="detail-row"><span>Requested by</span><strong>{request.shopper.name}</strong></div>
            <div className="detail-row"><span>Category</span><strong>{categoryLabel(request.category)}</strong></div>
            <div className="detail-row"><span>Deliver to</span><strong>{request.deliverCity}, {countryName(request.deliverCountry)}</strong></div>
            <div className="detail-row"><span>Estimated weight</span><strong>{request.estWeightKg} kg</strong></div>
            <div className="detail-row"><span>Maximum price</span><strong>{formatEuro(request.maxPricePerKgCents)} / kg</strong></div>
            <div className="detail-row"><span>Needed by</span><strong>{formatDate(request.neededBy)}</strong></div>
            {request.itemUrl && <div className="detail-row"><span>Item link</span><a href={request.itemUrl} target="_blank" rel="noreferrer" className="text-link">See the item ↗</a></div>}
            <div className="detail-section"><h2>What they’re looking for</h2><p>{request.description}</p></div>
          </div>
        </section>
        <aside className="form-card">
          <h2>Make an offer</h2><p>Offer to bring this item on one of your trips from {countryName(request.itemCountry)}.</p>
          {ownRequest ? <div className="alert">This is your request. Travelers will be able to send you offers.</div> : session ? trips.length ? (
            <ApiForm endpoint="/api/bookings" redirectTo={(result) => `/bookings/${(result.booking as { id: string }).id}`} submitLabel="Send offer" className="form-fields">
              <input type="hidden" name="requestId" value={request.id} />
              <label className="form-label full">Choose your trip<select className="field-select" name="tripId" required defaultValue=""><option value="" disabled>Select a trip</option>{trips.map((trip) => <option value={trip.id} key={trip.id}>{trip.fromCity} → {trip.toCity} · {formatDate(trip.departureDate)} · {trip.remainingKg} kg spare</option>)}</select></label>
              <label className="form-label full">Your price per kg (€)<input className="field-input" name="pricePerKg" type="number" min="1" max={request.maxPricePerKgCents / 100} step=".5" defaultValue={request.maxPricePerKgCents / 100} required /></label>
              <label className="form-label full">Item category<CategorySelect defaultValue={request.category} /></label>
              <label className="form-label full">Item details<input className="field-input" name="itemDescription" defaultValue={request.title} required /></label>
              <label className="form-label full">Estimated weight (kg)<input className="field-input" name="weightKg" type="number" min=".1" max={request.estWeightKg} step=".1" defaultValue={request.estWeightKg} required /></label>
            </ApiForm>
          ) : <div className="alert">You don’t have an open trip from {countryName(request.itemCountry)} yet. <Link href="/trips/new"><strong>Post a trip</strong></Link> to make an offer.</div> : (
            <div className="alert">Please <Link href={`/login?next=/requests/${request.id}`}><strong>log in</strong></Link> or <Link href="/signup"><strong>create an account</strong></Link> to make an offer.</div>
          )}
          <div className="fee-breakdown"><div className="detail-row"><span>Shopper’s max</span><strong>{formatEuro(request.maxPricePerKgCents)} / kg</strong></div><div className="detail-row"><span>Platform fee</span><strong>3% paid by shopper</strong></div></div>
        </aside>
      </div>
    </div></main>
  );
}
