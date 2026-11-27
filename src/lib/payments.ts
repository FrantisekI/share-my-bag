export type MockPayment = {
  id: string;
  status: "PAID" | "RELEASED" | "REFUNDED";
  amountCents: number;
};

export async function createCheckout(
  bookingId: string,
  amountCents: number,
): Promise<MockPayment> {
  return { id: `test_${bookingId}`, status: "PAID", amountCents };
}

export async function releaseFunds(
  bookingId: string,
  amountCents: number,
): Promise<MockPayment> {
  return { id: `release_${bookingId}`, status: "RELEASED", amountCents };
}

export async function refund(
  bookingId: string,
  amountCents: number,
): Promise<MockPayment> {
  return { id: `refund_${bookingId}`, status: "REFUNDED", amountCents };
}
