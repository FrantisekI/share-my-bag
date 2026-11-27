import Link from "next/link";
import { CountrySelect } from "@/components/site";

export default function Home() {
  return (
    <main>
      <section className="hero-wrap">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> Made for the things you miss</span>
            <h1>Home is closer<br />than <em>you think.</em></h1>
            <p className="hero-lede">
              Find the little things you can’t get in Ireland. A traveler with spare
              luggage space can bring them along.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#get-started">Find something from abroad <span>↗</span></a>
              <Link className="text-link" href="/how-it-works">How it works <span>→</span></Link>
            </div>
            <div className="hero-proof"><span className="proof-avatars">✦ ◌ ✦</span><span>Good things travel better together.</span></div>
          </div>
          <div className="hero-art" aria-label="Illustration of a suitcase ready for a journey">
            <div className="art-sun" />
            <div className="art-route">DUB <span>··········→</span> WORLD</div>
            <div className="suitcase">
              <div className="suitcase-handle" />
              <div className="suitcase-label"><span>SHARE</span><strong>✦</strong><span>MY BAG</span></div>
              <div className="suitcase-sticker sticker-one">bonjour!</div>
              <div className="suitcase-sticker sticker-two">♡</div>
              <div className="suitcase-sticker sticker-three">AIR<br />MAIL</div>
              <div className="suitcase-lines" />
            </div>
            <div className="art-note note-top">a little room<br />for what matters</div>
            <div className="art-note note-bottom">packed with care<br />✦ shared with trust</div>
          </div>
        </div>
        <div className="hero-bottom"><span>IRELAND, MEET THE WORLD</span><span>✦ &nbsp; For expats, travelers & curious people &nbsp; ✦</span><span>EST. FOR THE JOURNEY</span></div>
      </section>

      <section className="section get-started" id="get-started">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">A good place to start</span>
            <h2>What do you want to do?</h2>
            <p>Whether you’re looking for something special or making room for someone else, you’re in the right place.</p>
          </div>
          <div className="choice-grid">
            <article className="choice-card choice-shopper">
              <div className="choice-top"><span className="choice-icon">⌕</span><span className="choice-number">01 / FIND IT</span></div>
              <h3>I want something<br />from abroad</h3>
              <p>Browse upcoming trips and find someone flying from the place your favourite things call home.</p>
              <form action="/trips" className="choice-form">
                <label>Item is from</label>
                <CountrySelect name="from" defaultValue="CN" />
                <label>I live in</label>
                <CountrySelect name="to" defaultValue="IE" />
                <button className="button button-dark" type="submit">Explore trips <span>↗</span></button>
              </form>
            </article>
            <article className="choice-card choice-traveler">
              <div className="choice-top"><span className="choice-icon">↗</span><span className="choice-number">02 / SHARE SPACE</span></div>
              <h3>I’m flying and have<br />spare luggage</h3>
              <p>Turn the extra space in your bag into a helping hand — and a little travel money, too.</p>
              <form action="/requests" className="choice-form">
                <label>I’m flying from</label>
                <CountrySelect name="itemCountry" defaultValue="GB" />
                <label>Deliver to</label>
                <CountrySelect name="deliverCountry" defaultValue="IE" />
                <button className="button button-outline" type="submit">Find requests <span>↗</span></button>
              </form>
              <Link className="post-trip-link" href="/trips/new">Already have a trip? <strong>Post your trip →</strong></Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section steps-section">
        <div className="container">
          <div className="section-heading section-heading-row">
            <div><span className="eyebrow">A little goes a long way</span><h2>How Share My Bag works</h2></div>
            <p>Real people, a bit of extra space, and the things that make you feel at home.</p>
          </div>
          <div className="steps-grid">
            <article className="step-card"><span className="step-index">01</span><div className="step-mark">⌕</div><h3>Find your thing</h3><p>Search trips or post a request for something from the place you call home.</p></article>
            <article className="step-card"><span className="step-index">02</span><div className="step-mark">↔</div><h3>Make a connection</h3><p>Agree on the details with your traveler. Your payment is held safely until delivery.</p></article>
            <article className="step-card"><span className="step-index">03</span><div className="step-mark">✦</div><h3>Bring it together</h3><p>Meet in Ireland, hand over the item, and confirm everything arrived just right.</p></article>
          </div>
          <div className="fee-note"><span className="fee-spark">✳</span><p><strong>Just 3% to keep things moving.</strong> A small service fee is added at checkout. Travelers keep the full amount they set.</p><Link href="/how-it-works">The details <span>→</span></Link></div>
        </div>
      </section>

      <section className="trust-section">
        <div className="container trust-grid">
          <div><span className="eyebrow">Travel thoughtfully</span><h2>Good journeys<br />start with <em>good care.</em></h2></div>
          <div className="trust-copy"><p>Every Share My Bag trip is a real person, sharing a little room in their luggage. Keep things clear, kind and safe — and make sure anything you carry follows customs and airline rules.</p><Link className="button button-light" href="/how-it-works">Our safety promise <span>↗</span></Link></div>
        </div>
      </section>
    </main>
  );
}
