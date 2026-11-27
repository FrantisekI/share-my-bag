import Link from "next/link";
import { CountrySelect } from "@/components/site";
import { RequestCard } from "@/components/listings";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Search = Record<string, string | string[] | undefined>;

export default async function RequestsPage({ searchParams }: { searchParams: Search }) {
  const itemCountry = value(searchParams.itemCountry);
  const deliverCountry = value(searchParams.deliverCountry);
  const requests = await prisma.request.findMany({
    where: {
      status: "OPEN",
      ...(itemCountry ? { itemCountry } : {}),
      ...(deliverCountry ? { deliverCountry } : {}),
    },
    include: { shopper: { select: { name: true } } },
    orderBy: { neededBy: "asc" },
  });
  return (
    <main className="page-main"><div className="container">
      <div className="page-intro">
        <span className="eyebrow">A little help from home</span><h1>Requests from shoppers</h1>
        <p>Find something you can bring on your next trip. Make an offer and agree on the details together.</p>
      </div>
      <form action="/requests" className="filter-panel">
        <div className="filter-grid">
          <label className="filter-field">Item is from<CountrySelect name="itemCountry" defaultValue={itemCountry ?? ""} anyCountry /></label>
          <label className="filter-field">Deliver to<CountrySelect name="deliverCountry" defaultValue={deliverCountry ?? ""} anyCountry /></label>
          <div className="filter-field" style={{ justifyContent: "end" }}><button className="button button-dark button-small" type="submit">Find requests <span>↗</span></button></div>
          <div className="filter-field" style={{ justifyContent: "end" }}><Link className="text-link" href="/requests">Clear filters</Link></div>
        </div>
      </form>
      <div className="listing-head"><span><strong>{requests.length}</strong> shoppers looking for help</span><Link className="text-link" href="/trips/new">Flying soon? Post your trip <span>→</span></Link></div>
      {requests.length ? <div className="listing-grid">{requests.map((request) => <RequestCard key={request.id} request={request} />)}</div> : (
        <div className="empty-state"><h3>No requests for this route yet</h3><p>Explore open trips or check back in a little while.</p><Link className="button button-primary button-small" href="/trips">Browse trips</Link></div>
      )}
    </div></main>
  );
}

function value(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
