import { describe, expect, it } from "vitest";
import { quote } from "./pricing";

describe("quote", () => {
  it("adds a rounded 3% fee to the subtotal", () => {
    expect(quote(2.5, 800)).toEqual({
      subtotalCents: 2000,
      serviceFeeCents: 60,
      totalCents: 2060,
    });
  });

  it("rounds fee cents to the nearest integer", () => {
    expect(quote(1, 50)).toEqual({
      subtotalCents: 50,
      serviceFeeCents: 2,
      totalCents: 52,
    });
  });

  it("rejects invalid weights and prices", () => {
    expect(() => quote(0, 800)).toThrow("Weight must be greater than zero.");
    expect(() => quote(1, 12.5)).toThrow("Price per kilogram must be a non-negative integer.");
  });
});
