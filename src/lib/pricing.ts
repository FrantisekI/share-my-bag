export const PLATFORM_FEE_RATE = 0.03;

export type PriceQuote = {
  subtotalCents: number;
  serviceFeeCents: number;
  totalCents: number;
};

export function quote(
  weightKg: number,
  pricePerKgCents: number,
): PriceQuote {
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    throw new Error("Weight must be greater than zero.");
  }
  if (!Number.isInteger(pricePerKgCents) || pricePerKgCents < 0) {
    throw new Error("Price per kilogram must be a non-negative integer.");
  }

  const subtotalCents = Math.round(weightKg * pricePerKgCents);
  const serviceFeeCents = Math.round(subtotalCents * PLATFORM_FEE_RATE);
  return {
    subtotalCents,
    serviceFeeCents,
    totalCents: subtotalCents + serviceFeeCents,
  };
}

export function formatEuro(cents: number): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}
