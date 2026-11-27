import Link from "next/link";

export default function HowItWorksPage() {
  return (
    <main className="page-main"><div className="container">
      <div className="page-intro"><span className="eyebrow">The little details</span><h1>How Share My Bag works</h1><p>A simple way to make room for the things you miss — built around real people and thoughtful travel.</p></div>
      <div className="how-grid">
        <article className="how-card"><span className="step-index">01 · FIND</span><h2>Look for a trip or post a request</h2><p>Shoppers can browse trips by country, date and price, or describe an item they’re hoping to find. Travelers can post their route and spare luggage space.</p></article>
        <article className="how-card"><span className="step-index">02 · AGREE</span><h2>Make a plan together</h2><p>Request space on a trip or make an offer on a shopper’s request. Use your booking’s message thread to confirm the item, timing and handover details.</p></article>
        <article className="how-card"><span className="step-index">03 · COMPLETE</span><h2>Pay, meet and confirm</h2><p>After a traveler accepts, shoppers can pay through test-mode escrow. Meet in Ireland, confirm the item has arrived, and the traveler receives their listed price.</p></article>
      </div>
      <div className="detail-grid">
        <section className="content-panel">
          <h2>Payments & the 3% service fee</h2>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.8 }}>The shopper pays the trip price plus a 3% service fee. The traveler receives the full listed price per kilogram. Payments in this MVP are simulated: “Pay now (test mode)” marks a booking paid but does not charge a real card.</p>
          <div className="divider" />
          <h2>Customs, airline rules & prohibited items</h2>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.8 }}>Travelers must comply with all customs, import, tax and airline rules that apply to their journey. Some goods may be prohibited, restricted, duty-paid or subject to quantity limits. This platform does not determine whether an item can legally travel.</p>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.8, marginTop: 12 }}>Travelers can refuse any item, at any time. Always inspect an item yourself before packing it, and never carry a sealed or unknown package for someone else. Do not agree to carry anything you are uncomfortable with.</p>
          <div className="alert-note" style={{ marginTop: 18 }}>Share My Bag is a marketplace MVP, not a customs authority, airline, carrier, payment provider or legal adviser. Check official guidance before arranging a delivery.</div>
        </section>
        <aside className="form-card"><h2>Good journeys start with care</h2><p>Keep item descriptions accurate, ask questions early, and agree on a safe public meeting point.</p><div className="detail-row"><span>Platform fee</span><strong>3% paid by shopper</strong></div><div className="detail-row"><span>Traveler payout</span><strong>Full trip price</strong></div><div className="divider" /><Link className="button button-primary" href="/signup">Get started <span>↗</span></Link></aside>
      </div>
    </div></main>
  );
}
