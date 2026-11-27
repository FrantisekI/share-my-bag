import { redirect } from "next/navigation";
import { ApiForm } from "@/components/site-actions";
import { CountrySelect } from "@/components/site";
import { CATEGORIES } from "@/lib/categories";
import { getSession } from "@/lib/auth";

export default async function NewTripPage() {
  if (!await getSession()) redirect("/login?next=/trips/new");
  return (
    <main className="page-main"><div className="container">
      <div className="page-intro"><span className="eyebrow">Make a little room</span><h1>Post your trip</h1><p>Tell shoppers where you’re headed and how much luggage space you can share.</p></div>
      <div className="detail-grid">
        <section className="content-panel">
          <h2>Trip details</h2>
          <p className="muted" style={{ fontSize: 12, lineHeight: 1.7 }}>You’re in control of what you carry. List categories you can’t take and share any useful details about your journey.</p>
          <div className="divider" />
          <ApiForm endpoint="/api/trips" redirectTo="/dashboard?tab=trips" submitLabel="Post trip" className="form-fields">
            <label className="form-label">Flying from country<CountrySelect name="fromCountry" defaultValue="GB" required /></label>
            <label className="form-label">From city<input className="field-input" name="fromCity" placeholder="e.g. London" required /></label>
            <label className="form-label">Arriving in<CountrySelect name="toCountry" defaultValue="IE" required /></label>
            <label className="form-label">Arrival city<input className="field-input" name="toCity" placeholder="Dublin" required /></label>
            <label className="form-label">Departure date<input className="field-input" name="departureDate" type="date" required /></label>
            <label className="form-label">Arrival date<input className="field-input" name="arrivalDate" type="date" required /></label>
            <label className="form-label">Airline<input className="field-input" name="airline" placeholder="Optional" /></label>
            <label className="form-label">Flight number<input className="field-input" name="flightNumber" placeholder="Optional" /></label>
            <label className="form-label">Your price per kg (€)<input className="field-input" name="pricePerKg" type="number" min="1" step=".5" placeholder="8" required /></label>
            <label className="form-label">Spare luggage space (kg)<input className="field-input" name="totalSpareKg" type="number" min=".1" step=".1" placeholder="5" required /></label>
            <label className="form-label full">Notes for shoppers<textarea className="field-textarea" name="notes" placeholder="Share meetup preferences, timing, or other useful details." /></label>
            <div className="form-label full">
              Categories you can’t carry
              <div className="field-checks">{CATEGORIES.map((category) => (
                <label className="field-check" key={category.key}><input type="checkbox" name="prohibited" value={category.key} />{category.label}</label>
              ))}</div>
            </div>
          </ApiForm>
        </section>
        <aside>
          <div className="form-card"><h2>A few good-to-knows</h2><p>Only accept items you’re comfortable carrying. You can always say no to a booking.</p>
            <div className="alert-note">Travelers are responsible for checking customs, import and airline rules for every item. Never carry anything you haven’t inspected and agreed to.</div>
            <div className="detail-row"><span>Platform fee</span><strong>3% paid by shopper</strong></div>
            <div className="detail-row"><span>You receive</span><strong>Your full listed price</strong></div>
          </div>
        </aside>
      </div>
    </div></main>
  );
}
