export type BookingStatus =
  | "PENDING"
  | "ACCEPTED"
  | "DECLINED"
  | "CANCELLED"
  | "PAID"
  | "DELIVERED"
  | "COMPLETED";
export type BookingRole = "SHOPPER" | "TRAVELER";
export type BookingInitiator = BookingRole;
export type BookingAction =
  | "ACCEPT"
  | "DECLINE"
  | "CANCEL"
  | "PAY"
  | "DELIVER"
  | "COMPLETE";

export type BookingState = {
  status: BookingStatus;
  initiatedBy: BookingInitiator;
};

const transitions: Record<
  BookingAction,
  (booking: BookingState, actor: BookingRole) => boolean
> = {
  ACCEPT: (booking, actor) =>
    booking.status === "PENDING" && actor !== booking.initiatedBy,
  DECLINE: (booking, actor) =>
    booking.status === "PENDING" && actor !== booking.initiatedBy,
  CANCEL: (booking, actor) =>
    (booking.status === "PENDING" && actor === booking.initiatedBy) ||
    booking.status === "ACCEPTED" ||
    booking.status === "PAID",
  PAY: (booking, actor) =>
    booking.status === "ACCEPTED" && actor === "SHOPPER",
  DELIVER: (booking, actor) =>
    booking.status === "PAID" && actor === "TRAVELER",
  COMPLETE: (booking, actor) =>
    booking.status === "DELIVERED" && actor === "SHOPPER",
};

export function canTransition(
  booking: BookingState,
  action: BookingAction,
  actor: BookingRole,
): boolean {
  return transitions[action](booking, actor);
}

export function transition(
  booking: BookingState,
  action: BookingAction,
  actor: BookingRole,
): BookingStatus {
  if (!canTransition(booking, action, actor)) {
    throw new Error(
      `${actor} cannot ${action.toLowerCase()} a ${booking.status.toLowerCase()} booking.`,
    );
  }
  const next: Record<BookingAction, BookingStatus> = {
    ACCEPT: "ACCEPTED",
    DECLINE: "DECLINED",
    CANCEL: "CANCELLED",
    PAY: "PAID",
    DELIVER: "DELIVERED",
    COMPLETE: "COMPLETED",
  };
  return next[action];
}

export function validateBookingCapacity(input: {
  category: string;
  weightKg: number;
  remainingKg: number;
  prohibited: string[];
}): void {
  if (input.prohibited.includes(input.category)) {
    throw new Error("This trip does not accept that item category.");
  }
  if (!Number.isFinite(input.weightKg) || input.weightKg <= 0) {
    throw new Error("Weight must be greater than zero.");
  }
  if (input.weightKg > input.remainingKg) {
    throw new Error("This trip does not have enough luggage space remaining.");
  }
}
