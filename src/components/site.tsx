import Link from "next/link";
import { getSession } from "@/lib/auth";
import { COUNTRIES } from "@/lib/countries";
import { LogoutButton } from "@/components/site-actions";

export function CountrySelect({
  name,
  defaultValue = "IE",
  required = false,
  className,
  anyCountry = false,
}: {
  name: string;
  defaultValue?: string;
  required?: boolean;
  className?: string;
  anyCountry?: boolean;
}) {
  return (
    <select
      className={className ?? "field-select"}
      name={name}
      defaultValue={defaultValue}
      required={required}
    >
      {anyCountry && <option value="">Any country</option>}
      {COUNTRIES.map((country) => (
        <option value={country.code} key={country.code}>
          {country.flag} {country.name}
        </option>
      ))}
    </select>
  );
}

export function Header() {
  return <HeaderContents />;
}

async function HeaderContents() {
  const session = await getSession();
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="Share My Bag home">
          <span className="brand-mark">✦</span>
          <span>share <em>my bag</em></span>
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <Link href="/trips">Find a trip</Link>
          <Link href="/requests">Requests</Link>
          <Link href="/how-it-works">How it works</Link>
        </nav>
        <div className="header-account">
          {session ? (
            <>
              <span className="header-user">Hi, {session.name.split(" ")[0]}</span>
              <Link href="/dashboard">Dashboard</Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link className="button button-primary button-small" href="/signup">
                Join Share My Bag
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Link className="brand" href="/">
          <span className="brand-mark">✦</span>
          <span>share <em>my bag</em></span>
        </Link>
        <div className="footer-links">
          <Link href="/trips">Browse trips</Link>
          <Link href="/requests">Requests</Link>
          <Link href="/how-it-works">Safety & how it works</Link>
        </div>
        <span className="footer-note">A little room for what matters. &nbsp;✦</span>
      </div>
    </footer>
  );
}
