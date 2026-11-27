import Link from "next/link";
import { redirect } from "next/navigation";
import { ApiForm } from "@/components/site-actions";
import { getSession } from "@/lib/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  if (await getSession()) redirect("/dashboard");
  const next = searchParams.next?.startsWith("/") ? searchParams.next : "/dashboard";
  return (
    <main className="auth-wrap"><section className="auth-card">
      <span className="eyebrow">Lovely to see you again</span><h1>Welcome back</h1>
      <p>Log in to pick up where you left off.</p>
      <ApiForm endpoint="/api/auth/login" redirectTo={next} submitLabel="Log in" className="form-fields">
        <label className="form-label">Email address<input className="field-input" type="email" name="email" autoComplete="email" required /></label>
        <label className="form-label">Password<input className="field-input" type="password" name="password" autoComplete="current-password" required /></label>
      </ApiForm>
      <div className="auth-switch">New to Share My Bag? <Link href="/signup">Create an account</Link></div>
    </section></main>
  );
}
