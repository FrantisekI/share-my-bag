import Link from "next/link";
import { redirect } from "next/navigation";
import { ApiForm } from "@/components/site-actions";
import { CountrySelect } from "@/components/site";
import { getSession } from "@/lib/auth";

export default async function SignupPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <main className="auth-wrap"><section className="auth-card">
      <span className="eyebrow">Come on in</span><h1>Join Share My Bag</h1>
      <p>Make room for the things you miss — or share a little extra space with someone who needs it.</p>
      <ApiForm endpoint="/api/auth/signup" redirectTo="/dashboard" submitLabel="Create your account" className="form-fields">
        <label className="form-label">Your name<input className="field-input" name="name" autoComplete="name" required maxLength={80} /></label>
        <label className="form-label">Email address<input className="field-input" type="email" name="email" autoComplete="email" required /></label>
        <label className="form-label">Password<input className="field-input" type="password" name="password" autoComplete="new-password" minLength={8} required /></label>
        <label className="form-label">Where do you live?<CountrySelect name="residenceCountry" defaultValue="IE" required /></label>
      </ApiForm>
      <div className="auth-switch">Already a member? <Link href="/login">Log in</Link></div>
    </section></main>
  );
}
