import Link from "next/link";
import { redirect } from "next/navigation";
import { BookingActionButton } from "@/components/site-actions";
import { formatDate } from "@/components/listings";
import { getSession } from "@/lib/auth";
import { formatEuro } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";

const tabs = [
  ["trips", "My trips"],
  ["requests", "My requests"],
  ["buyer", "Bookings as buyer"],
  ["traveler", "Bookings as traveler"],
] as const;

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");
  const active = tabs.some(([key]) => key === searchParams.tab) ? searchParams.tab! : "trips";
  const [trips, requests, buyerBookings, travelerBookings] = await Promise.all([
    prisma.trip.findMany({ where: { travelerId: session.id }, orderBy: { departureDate: "asc" } }),
    prisma.request.findMany({ where: { shopperId: session.id }, orderBy: { createdAt: "desc" } }),
    prisma.booking.findMany({
      where: { shopperId: session.id },
      include: { trip: true, traveler: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.booking.findMany({
      where: { travelerId: session.id },
      include: { trip: true, shopper: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return (
    <main className="page-main"><div className="container">
      <div className="page-intro"><span className="eyebrow">Your Share My Bag</span><h1>Hello, {session.name.split(" ")[0]}</h1><p>Keep track of trips, requests and the little things on their way.</p></div>
      <nav className="tab-nav" aria-label="Dashboard sections">
        {tabs.map(([key, label]) => <Link className={active === key ? "active" : ""} href={`/dashboard?tab=${key}`} key={key}>{label}</Link>)}
      </nav>
      <section className="content-panel">
        {active === "trips" && <>
          <div className="listing-head" style={{ marginTop: 0 }}><span><strong>{trips.length}</strong> trips posted</span><Link className="button button-primary button-small" href="/trips/new">Post a trip +</Link></div>
          {trips.length ? <div className="dashboard-list">{trips.map((trip) => <div className="dashboard-row" key={trip.id}>
            <div><h3>{trip.fromCity} → {trip.toCity}</h3><p>{formatDate(trip.departureDate)} · {trip.remainingKg} / {trip.totalSpareKg} kg remaining · {formatEuro(trip.pricePerKgCents)} / kg</p></div>
            <span className={`status-pill ${trip.status === "CLOSED" ? "status-cancelled" : ""}`}>{trip.status}</span>
            <Link className="text-link" href={`/trips/${trip.id}`}>View trip →</Link>
          </div>)}</div> : <Empty title="No trips posted yet" copy="Share your next journey with someone looking for a little space." href="/trips/new" label="Post your trip" />}
        </>}
        {active === "requests" && <>
          <div className="listing-head" style={{ marginTop: 0 }}><span><strong>{requests.length}</strong> requests posted</span><Link className="button button-primary button-small" href="/requests/new">Post a request +</Link></div>
          {requests.length ? <div className="dashboard-list">{requests.map((request) => <div className="dashboard-row" key={request.id}>
            <div><h3>{request.title}</h3><p>{request.deliverCity} · {request.estWeightKg} kg · Needed by {formatDate(request.neededBy)}</p></div>
            <span className={`status-pill ${request.status === "CLOSED" ? "status-cancelled" : ""}`}>{request.status}</span>
            <Link className="text-link" href={`/requests/${request.id}`}>View request →</Link>
          </div>)}</div> : <Empty title="No requests posted yet" copy="Write down the things you’d love to find from home." href="/requests/new" label="Post a request" />}
        </>}
        {active === "buyer" && <BookingList
          bookings={buyerBookings}
          otherParty="traveler"
          empty={<Empty title="No buyer bookings yet" copy="Find a trip and ask a traveler to bring something along." href="/trips" label="Browse trips" />}
        />}
        {active === "traveler" && <BookingList
          bookings={travelerBookings}
          otherParty="shopper"
          empty={<Empty title="No traveler bookings yet" copy="Post a trip or find a request to make an offer." href="/trips/new" label="Post your trip" />}
        />}
      </section>
    </div></main>
  );
}

function BookingList({
  bookings,
  otherParty,
  empty,
}: {
  bookings: Array<{
    id: string;
    status: string;
    initiatedBy: string;
    shopperId: string;
    travelerId: string;
    itemDescription: string;
    totalCents: number;
    weightKg: number;
    trip: { fromCity: string; toCity: string };
    shopper?: { name: string };
    traveler?: { name: string };
  }>;
  otherParty: "shopper" | "traveler";
  empty: React.ReactNode;
}) {
  if (!bookings.length) return <>{empty}</>;
  return <div className="dashboard-list">{bookings.map((booking) => (
    <div className="dashboard-row" key={booking.id}>
      <div><h3>{booking.itemDescription}</h3><p>{booking.trip.fromCity} → {booking.trip.toCity} · {booking.weightKg} kg · {otherParty === "shopper" ? booking.traveler?.name : booking.shopper?.name} · {formatEuro(booking.totalCents)} total</p></div>
      <span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status}</span>
      <div className="inline-actions dashboard-row-action">
        <ActionForBooking booking={booking} currentRole={otherParty === "shopper" ? "SHOPPER" : "TRAVELER"} />
        <Link className="text-link" href={`/bookings/${booking.id}`}>Details →</Link>
      </div>
    </div>
  ))}</div>;
}

function ActionForBooking({
  booking,
  currentRole,
}: {
  booking: { id: string; status: string; initiatedBy: string };
  currentRole: "SHOPPER" | "TRAVELER";
}) {
  const button = (action: string, label: string, variant?: string) => (
    <BookingActionButton bookingId={booking.id} action={action} label={label} variant={variant} />
  );
  if (booking.status === "PENDING") {
    if (booking.initiatedBy === currentRole) return button("CANCEL", "Cancel", "button button-outline button-small");
    return <>{button("ACCEPT", "Accept", "button button-primary button-small")}{button("DECLINE", "Decline", "button button-outline button-small")}</>;
  }
  if (booking.status === "ACCEPTED") return currentRole === "SHOPPER"
    ? button("PAY", "Pay now", "button button-primary button-small")
    : button("CANCEL", "Cancel", "button button-outline button-small");
  if (booking.status === "PAID") return currentRole === "TRAVELER"
    ? button("DELIVER", "Mark delivered", "button button-primary button-small")
    : button("CANCEL", "Cancel", "button button-outline button-small");
  if (booking.status === "DELIVERED" && currentRole === "SHOPPER") return button("COMPLETE", "Confirm receipt", "button button-primary button-small");
  return null;
}

function Empty({ title, copy, href, label }: { title: string; copy: string; href: string; label: string }) {
  return <div className="empty-state"><h3>{title}</h3><p>{copy}</p><Link className="button button-primary button-small" href={href}>{label}</Link></div>;
}
