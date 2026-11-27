import { redirect } from "next/navigation";
import { ApiForm } from "@/components/site-actions";
import { CountrySelect } from "@/components/site";
import { CategorySelect } from "@/components/listings";
import { getSession } from "@/lib/auth";

export default async function NewRequestPage() {
  if (!await getSession()) redirect("/login?next=/requests/new");
  return (
    <main className="page-main"><div className="container">
      <div className="page-intro"><span className="eyebrow">Ask the world, kindly</span><h1>Post a request</h1><p>Tell travelers what you’re hoping to find. You can chat and agree on details before anything is packed.</p></div>
      <div className="detail-grid">
        <section className="content-panel">
          <h2>What are you looking for?</h2><div className="divider" />
          <ApiForm endpoint="/api/requests" redirectTo="/dashboard?tab=requests" submitLabel="Post request" className="form-fields">
            <label className="form-label full">Item name<input className="field-input" name="title" placeholder="e.g. My favourite tea" required /></label>
            <label className="form-label full">Tell travelers a little more<textarea className="field-textarea" name="description" placeholder="Brand, size, colour, or anything else that helps identify the right item." required /></label>
            <label className="form-label">Category<CategorySelect defaultValue="food_snacks" /></label>
            <label className="form-label">Item country<CountrySelect name="itemCountry" defaultValue="IN" required /></label>
            <label className="form-label">Deliver to<CountrySelect name="deliverCountry" defaultValue="IE" required /></label>
            <label className="form-label">Delivery city<input className="field-input" name="deliverCity" defaultValue="Dublin" required /></label>
            <label className="form-label">Estimated weight (kg)<input className="field-input" name="estWeightKg" type="number" min=".1" step=".1" defaultValue="1" required /></label>
            <label className="form-label">Maximum price per kg (€)<input className="field-input" name="maxPricePerKg" type="number" min="1" step=".5" defaultValue="10" required /></label>
            <label className="form-label">Needed by<input className="field-input" name="neededBy" type="date" required /></label>
            <label className="form-label">Item link (optional)<input className="field-input" name="itemUrl" type="url" placeholder="https://" /></label>
          </ApiForm>
        </section>
        <aside className="form-card"><h2>How offers work</h2><p>Travelers with a matching open trip can suggest a price and delivery plan. You’ll choose whether to accept.</p><div className="alert-note">Only share information you’re comfortable sharing. Your payment is held in test-mode escrow after you accept an offer.</div></aside>
      </div>
    </div></main>
  );
}
