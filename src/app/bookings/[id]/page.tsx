import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BookingActionButton, MessageForm } from "@/components/site-actions";
import { formatDate } from "@/components/listings";
import { getSession } from "@/lib/auth";
import { type BookingRole, type BookingStatus } from "@/lib/bookings";
import { categoryLabel } from "@/lib/categories";
import { formatEuro } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const milestones: BookingStatus[] = ["PENDING", "ACCEPTED", "PAID", "DELIVERED", "COMPLETED"];

export default async function BookingDetailPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: {
      shopper: { select: { id: true, name: true } },
      traveler: { select: { id: true, name: true } },
      trip: true,
      request: true,
      messages: { include: { sender: { select: { id: true, name: true } } }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!booking || ![booking.shopperId, booking.travelerId].includes(session.id)) notFound();
  const role: BookingRole = booking.shopperId === session.id ? "SHOPPER" : "TRAVELER";
  const isInitiator = booking.initiatedBy === role;
  const currentIndex = milestones.indexOf(booking.status as BookingStatus);
  const terminal = ["DECLINED", "CANCELLED"].includes(booking.status);

  return (
    <main className="page-main"><div className="container">
      <div className="page-intro"><Link className="text-link" href="/dashboard">← Your dashboard</Link></div>
      <div className="detail-grid">
        <section>
          <span className="eyebrow">Booking details · {booking.id.slice(-7).toUpperCase()}</span>
          <h1 className="detail-title">{booking.itemDescription}</h1>
          <div className="content-panel">
            <div className="card-topline"><span>{booking.trip.fromCity} → {booking.trip.toCity} · {formatDate(booking.trip.arrivalDate)}</span><span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status}</span></div>
            {!terminal && <div className="timeline">{milestones.map((status, index) => <div className={`timeline-step ${currentIndex >= index ? "active" : ""}`} key={status}>{timelineLabel(status)}</div>)}</div>}
            {terminal && <div className="alert" style={{ marginTop: 18 }}>This booking was {booking.status.toLowerCase()}. No further actions are available.</div>}
            <div className="detail-section"><h2>People in this booking</h2>
              <div className="detail-row"><span>Shopper</span><strong>{booking.shopper.name}{role === "SHOPPER" ? " (you)" : ""}</strong></div>
              <div className="detail-row"><span>Traveler</span><strong>{booking.traveler.name}{role === "TRAVELER" ? " (you)" : ""}</strong></div>
            </div>
            <div className="detail-section"><h2>Item & trip</h2>
              <div className="detail-row"><span>Category</span><strong>{categoryLabel(booking.category)}</strong></div>
              <div className="detail-row"><span>Weight</span><strong>{booking.weightKg} kg</strong></div>
              <div className="detail-row"><span>Route</span><strong>{booking.trip.fromCity} → {booking.trip.toCity}</strong></div>
              <div className="detail-row"><span>Arrival date</span><strong>{formatDate(booking.trip.arrivalDate)}</strong></div>
              {booking.request && <div className="detail-row"><span>Request</span><strong>{booking.request.title}</strong></div>}
            </div>
            <div className="detail-section"><h2>Payment breakdown</h2>
              <div className="detail-row"><span>{booking.weightKg} kg × {formatEuro(booking.pricePerKgCents)} / kg</span><strong>{formatEuro(booking.subtotalCents)}</strong></div>
              <div className="detail-row"><span>3% service fee</span><strong>{formatEuro(booking.serviceFeeCents)}</strong></div>
              <div className="detail-row"><strong>Total paid by shopper</strong><strong>{formatEuro(booking.totalCents)}</strong></div>
              <div className="detail-row"><span>Traveler receives</span><strong>{formatEuro(booking.subtotalCents)}</strong></div>
            </div>
            <div className="detail-section"><h2>Next steps</h2><p>{nextCopy(booking.status, role, isInitiator)}</p>
              <div className="inline-actions" style={{ marginTop: 14 }}>
                {booking.status === "PENDING" && booking.initiatedBy !== role && <>
                  <BookingActionButton bookingId={booking.id} action="ACCEPT" label="Accept booking" />
                  <BookingActionButton bookingId={booking.id} action="DECLINE" label="Decline" variant="button button-outline" />
                </>}
                {booking.status === "PENDING" && isInitiator && <BookingActionButton bookingId={booking.id} action="CANCEL" label="Cancel request" variant="button button-outline" />}
                {booking.status === "ACCEPTED" && role === "SHOPPER" && <BookingActionButton bookingId={booking.id} action="PAY" label="Pay now (test mode)" />}
                {booking.status === "ACCEPTED" && role === "TRAVELER" && <BookingActionButton bookingId={booking.id} action="CANCEL" label="Cancel booking" variant="button button-outline" />}
                {booking.status === "PAID" && role === "TRAVELER" && <BookingActionButton bookingId={booking.id} action="DELIVER" label="Mark as delivered" />}
                {booking.status === "PAID" && role === "SHOPPER" && <BookingActionButton bookingId={booking.id} action="CANCEL" label="Cancel and refund" variant="button button-outline" />}
                {booking.status === "DELIVERED" && role === "SHOPPER" && <BookingActionButton bookingId={booking.id} action="COMPLETE" label="Confirm receipt" />}
                {booking.status === "DELIVERED" && role === "TRAVELER" && <span className="muted" style={{ fontSize: 11 }}>Waiting for the shopper to confirm receipt.</span>}
              </div>
            </div>
          </div>
        </section>
        <aside className="form-card">
          <h2>Messages</h2><p>Keep item details and meet-up plans right here.</p>
          <div className="message-list">
            {booking.messages.length ? booking.messages.map((message) => (
              <div className={`message-bubble ${message.senderId === session.id ? "mine" : ""}`} key={message.id}>
                <small>{message.sender.name} · {new Intl.DateTimeFormat("en-IE", { hour: "numeric", minute: "2-digit", day: "numeric", month: "short" }).format(message.createdAt)}</small>
                {message.body}
              </div>
            )) : <p className="muted" style={{ fontSize: 11 }}>No messages yet. Say hello and agree on the details.</p>}
          </div>
          <MessageForm bookingId={booking.id} />
          <div className="divider" />
          <div className="alert-note">Only agree to carry items you have personally checked. Keep messages on Share My Bag so both sides can refer back to the plan.</div>
        </aside>
      </div>
    </div></main>
  );
}

function timelineLabel(status: BookingStatus) {
  return ({
    PENDING: "Requested",
    ACCEPTED: "Accepted",
    DECLINED: "Declined",
    CANCELLED: "Cancelled",
    PAID: "Paid",
    DELIVERED: "Handed over",
    COMPLETED: "Complete",
  })[status];
}

function nextCopy(status: string, role: BookingRole, isInitiator: boolean) {
  if (status === "PENDING") return isInitiator
    ? "Your request is with the other person. They can accept or decline, and you can cancel while it’s pending."
    : "Review the item details and trip timing. Accept only if you’re comfortable carrying this item.";
  if (status === "ACCEPTED") return role === "SHOPPER"
    ? "Your space is reserved. Pay in test mode to place the money in escrow."
    : "The shopper can now pay. You can cancel this booking if plans change.";
  if (status === "PAID") return role === "TRAVELER"
    ? "The payment is held in test-mode escrow. Mark this booking delivered when you hand the item over."
    : "Your payment is held safely. Confirm receipt after the item has been handed to you.";
  if (status === "DELIVERED") return role === "SHOPPER"
    ? "Once you have the item, confirm receipt. This releases the traveler’s payment."
    : "The item has been marked as handed over. The shopper’s confirmation releases your payment.";
  if (status === "COMPLETED") return "This booking is complete. Thanks for making a little room for someone.";
  return "This booking is closed.";
}
