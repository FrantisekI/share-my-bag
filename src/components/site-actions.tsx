"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";

type ApiFormProps = {
  endpoint: string;
  redirectTo: string;
  submitLabel: string;
  children: ReactNode;
  className?: string;
  submitClassName?: string;
};

function resolveRedirectTo(template: string, result: unknown) {
  return template.replace(/\{([^{}]+)\}/g, (_token, path: string) => {
    let value = result;
    for (const key of path.split(".")) {
      if (!value || typeof value !== "object" || !(key in value)) {
        throw new Error(`The response is missing "${path}".`);
      }
      value = (value as Record<string, unknown>)[key];
    }
    if ((typeof value !== "string" && typeof value !== "number") || String(value).length === 0) {
      throw new Error(`The response is missing "${path}".`);
    }
    return encodeURIComponent(String(value));
  });
}

export function ApiForm({
  endpoint,
  redirectTo,
  submitLabel,
  children,
  className,
  submitClassName = "button button-primary",
}: ApiFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const formData = new FormData(event.currentTarget);
    const data: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {};
    formData.forEach((value, key) => {
      if (key in data) {
        const current = data[key];
        data[key] = Array.isArray(current) ? [...current, value] : [current, value];
      } else {
        data[key] = value;
      }
    });
    if (formData.has("prohibited")) data.prohibited = formData.getAll("prohibited");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Something went wrong.");
      router.push(resolveRedirectTo(redirectTo, result));
      router.refresh();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={className} onSubmit={submit}>
      {children}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className={submitClassName} type="submit" disabled={pending}>
        {pending ? "One moment…" : submitLabel}
      </button>
    </form>
  );
}

export function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  return (
    <button className="logout-button" onClick={logout} type="button">
      Log out
    </button>
  );
}

export function BookingActionButton({
  bookingId,
  action,
  label,
  variant = "button button-primary",
}: {
  bookingId: string;
  action: string;
  label: string;
  variant?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function runAction() {
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/bookings/${bookingId}/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not update booking.");
      router.refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Could not update booking.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div>
      <button className={variant} onClick={runAction} type="button" disabled={pending}>
        {pending ? "Updating…" : label}
      </button>
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  );
}

export function PriceQuotePreview({
  weightField = "weightKg",
  pricePerKgCents,
}: {
  weightField?: string;
  pricePerKgCents: number;
}) {
  const [weight, setWeight] = useState(1);
  const subtotal = Math.round((Number(weight) || 0) * pricePerKgCents);
  const fee = Math.round(subtotal * 0.03);
  const euro = (cents: number) =>
    new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(cents / 100);
  return (
    <div className="fee-breakdown">
      <label className="filter-field">
        Weight (kg)
        <input
          className="field-input"
          type="number"
          name={weightField}
          min="0.1"
          max="100"
          step="0.1"
          defaultValue="1"
          onChange={(event) => setWeight(Number(event.target.value))}
          required
        />
      </label>
      <div className="detail-row"><span>Traveler receives</span><strong>{euro(subtotal)}</strong></div>
      <div className="detail-row"><span>3% service fee</span><strong>{euro(fee)}</strong></div>
      <div className="detail-row total"><span>You pay</span><strong>{euro(subtotal + fee)}</strong></div>
    </div>
  );
}

export function MessageForm({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form).get("body");
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/bookings/${bookingId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not send message.");
      form.reset();
      router.refresh();
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Could not send message.");
    } finally {
      setPending(false);
    }
  }
  return (
    <form className="message-compose" onSubmit={send}>
      <textarea className="field-textarea" name="body" placeholder="Write a friendly message…" required maxLength={2000} />
      <button className="button button-dark button-small" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
      {error && <p className="form-error">{error}</p>}
    </form>
  );
}
