import { describe, expect, it } from "vitest";
import {
  canTransition,
  transition,
  validateBookingCapacity,
} from "./bookings";

describe("booking transitions", () => {
  it("allows the other party to accept or decline a pending request", () => {
    const booking = { status: "PENDING" as const, initiatedBy: "SHOPPER" as const };
    expect(canTransition(booking, "ACCEPT", "TRAVELER")).toBe(true);
    expect(canTransition(booking, "DECLINE", "TRAVELER")).toBe(true);
    expect(canTransition(booking, "ACCEPT", "SHOPPER")).toBe(false);
    expect(transition(booking, "ACCEPT", "TRAVELER")).toBe("ACCEPTED");
  });

  it("allows cancellation to the initiator while pending", () => {
    const booking = { status: "PENDING" as const, initiatedBy: "TRAVELER" as const };
    expect(canTransition(booking, "CANCEL", "TRAVELER")).toBe(true);
    expect(canTransition(booking, "CANCEL", "SHOPPER")).toBe(false);
    expect(transition(booking, "CANCEL", "TRAVELER")).toBe("CANCELLED");
  });

  it("enforces the paid and delivery role sequence", () => {
    const accepted = { status: "ACCEPTED" as const, initiatedBy: "SHOPPER" as const };
    const paid = { status: "PAID" as const, initiatedBy: "SHOPPER" as const };
    const delivered = { status: "DELIVERED" as const, initiatedBy: "SHOPPER" as const };
    expect(canTransition(accepted, "PAY", "SHOPPER")).toBe(true);
    expect(canTransition(accepted, "PAY", "TRAVELER")).toBe(false);
    expect(canTransition(paid, "DELIVER", "TRAVELER")).toBe(true);
    expect(canTransition(paid, "DELIVER", "SHOPPER")).toBe(false);
    expect(canTransition(delivered, "COMPLETE", "SHOPPER")).toBe(true);
    expect(canTransition(delivered, "COMPLETE", "TRAVELER")).toBe(false);
    expect(() => transition(accepted, "COMPLETE", "SHOPPER")).toThrow();
  });

  it("allows either party to cancel an accepted or paid booking", () => {
    for (const status of ["ACCEPTED", "PAID"] as const) {
      const booking = { status, initiatedBy: "SHOPPER" as const };
      expect(canTransition(booking, "CANCEL", "SHOPPER")).toBe(true);
      expect(canTransition(booking, "CANCEL", "TRAVELER")).toBe(true);
    }
  });
});

describe("booking capacity validation", () => {
  it("rejects prohibited categories", () => {
    expect(() =>
      validateBookingCapacity({
        category: "alcohol",
        weightKg: 1,
        remainingKg: 5,
        prohibited: ["alcohol"],
      }),
    ).toThrow("This trip does not accept that item category.");
  });

  it("rejects non-positive or over-capacity weights", () => {
    expect(() =>
      validateBookingCapacity({
        category: "clothing",
        weightKg: 0,
        remainingKg: 5,
        prohibited: [],
      }),
    ).toThrow("Weight must be greater than zero.");
    expect(() =>
      validateBookingCapacity({
        category: "clothing",
        weightKg: 5.1,
        remainingKg: 5,
        prohibited: [],
      }),
    ).toThrow("This trip does not have enough luggage space remaining.");
  });
});
