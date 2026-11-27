You can see the website in [https://luggagelink-jet.vercel.app/](https://luggagelink-jet.vercel.app/)

Try the full Share My Bag app at [https://share-my-bag.vercel.app](https://share-my-bag.vercel.app) (demo login: `demo@sharemybag.test` / `password123`).

# ✈️ LuggageLink – Your Extra Space, Someone Else's Opportunity

**Turn unused luggage space into value. Connect travellers. Ship smarter.**

## 🌍 Overview

LuggageLink is a peer-to-peer marketplace that connects travellers who have extra space in their luggage with people who need to transport items to the same destination.

Every time someone flies, they often have unused baggage allowance or extra room in their suitcase. At the same time, other people may need to send small packages internationally without paying expensive traditional shipping fees.

**LuggageLink brings these two groups together.**

Travellers can list their available luggage space, set their destination, travel date, available weight and price. People who need to send an item can browse available trips, find a matching traveller and purchase space in their luggage.

Our goal is to make international shipping more affordable, sustainable and community-driven.

## 💡 The Problem

Traditional international shipping can be:
- Expensive, especially for small packages.
- Slow and inconvenient.
- Difficult for individuals sending items internationally.

Meanwhile, millions of travellers fly with unused luggage capacity every day.

This creates an opportunity to make better use of existing travel resources.

## 🚀 Our Solution

LuggageLink creates a marketplace where:

- **Travellers (Sellers):** Monetise unused luggage space by offering it to others.
- **Senders (Buyers):** Find affordable transportation for their packages through travellers already flying to their destination.

Instead of leaving luggage space unused, travellers can turn it into an additional source of income.

## ⭐ Key Features

### 🧳 For Travellers (Sellers)
- Create an account and personal profile.
- Publish upcoming flights.
- Specify departure and arrival destinations.
- Set departure dates.
- List available luggage capacity (kg).
- Set a price per kilogram or package.
- Manage booking requests.
- Track earnings and completed deliveries.

### 📦 For Senders (Buyers)
- Search for available flights by destination.
- Filter by departure date and available capacity.
- Compare prices between travellers.
- View traveller profiles and ratings.
- Request or purchase available luggage space.
- Track the status of their shipment.
- Rate and review completed transactions.

### 🔒 Trust & Safety
- User identity verification.
- Traveller ratings and reviews.
- Secure payment processing.
- Booking confirmation and delivery status.
- Clear rules regarding prohibited and restricted items.
- Communication between buyers and travellers.

## 🛒 How It Works

1. **Sign up:** Create an account as a traveller or sender.
2. **List available space:** Travellers publish their flight information and available luggage capacity.
3. **Find a match:** Senders search for travellers going to their desired destination.
4. **Book space:** Senders select an offer and submit a booking request.
5. **Coordinate:** Both parties agree on the item handover and collection arrangements.
6. **Complete the delivery:** The traveller transports the agreed item, subject to airline and customs requirements.
7. **Payment:** The traveller receives payment after successful completion, according to the platform's payment policy.

## 💰 Business Model

LuggageLink operates as a peer-to-peer marketplace.

Potential revenue streams include:

- **Transaction fees:** A small percentage of each successful booking.
- **Premium listings:** Travellers can pay to promote their offers.
- **Priority visibility:** Paid placement for selected listings.
- **Premium membership:** Additional features for frequent travellers and senders.


Before transporting any item, users must ensure that:
- The item is permitted by the airline and applicable authorities.
- Customs declarations and duties are properly handled.
- The traveller knows and verifies the contents of the package.
- Airline baggage weight and security restrictions are respected.
- Applicable laws in both departure and destination countries are followed.

The platform must not facilitate the transportation of illegal, dangerous or prohibited goods.


## 👨‍💻 Built At

Created during **[Codex community session] – 2026**.

Built with ❤️ by **foreigners**.

## 📄 License

This project is currently developed as a hackathon prototype. Licensing and commercial usage terms will be defined as the project evolves.


---

# Share My Bag — Development

Share My Bag is an English-language peer-to-peer luggage-space marketplace MVP for people living in Ireland. Shoppers can find trips from the country an item comes from or post a request; travelers can share spare luggage space and offer on matching requests.

### Requirements

- Node.js 20 LTS
- npm

### Local setup

```bash
nvm install 20
nvm use 20
cp .env.example .env
npm install
docker compose up -d postgres
npx prisma migrate deploy
npm run db:seed
npm run dev
```

On Windows Command Prompt, use `copy .env.example .env` instead of `cp`.

Docker Compose starts a local PostgreSQL 16 database using the credentials in `.env.example`. Alternatively, install PostgreSQL 14 or newer and create a database and user matching the `DATABASE_URL` and `DIRECT_DATABASE_URL` values in `.env`.

Open [http://localhost:3000](http://localhost:3000).

#### Demo login

- Email: `demo@sharemybag.test`
- Password: `password123`

The seed creates six demo accounts (including `mei@sharemybag.test`, `kenji@sharemybag.test`, `aisha@sharemybag.test`, `daniel@sharemybag.test` and `marta@sharemybag.test`) with the same password.

The seed refuses to run when the database already contains users. Setting `SEED_FORCE=1` permits destructive reseeding of trips, requests, bookings and messages.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production app |
| `npm start` | Start the production server |
| `npm run lint` | Run Next.js ESLint checks |
| `npx tsc --noEmit` | Type-check the app |
| `npm test` | Run Vitest unit tests |
| `npx prisma migrate deploy` | Apply checked-in PostgreSQL migrations |
| `npm run db:seed` | Load demo users, trips, requests and bookings |

### Architecture notes

- Next.js 14 App Router, React 18, TypeScript and Tailwind CSS.
- Prisma with PostgreSQL stores users, trips, requests, bookings and messages.
- Email/password authentication uses bcryptjs and a signed `jose` JWT in an httpOnly cookie. Set a long, random `AUTH_SECRET` outside local development.
- JSON route handlers under `src/app/api` power the account, listing, booking and message flows.
- `src/lib/bookings.ts` owns the pure booking transition rules. Booking updates verify the actor and transition server-side and update luggage capacity inside a Prisma transaction.
- `src/lib/pricing.ts` stores prices in integer euro cents and calculates the shopper-paid 3% service fee. The traveler receives the full subtotal.
- `src/lib/payments.ts` is a mock escrow boundary. “Pay now (test mode)” does not collect real money; release/refund calls are simulated.

### Deploying to Vercel

Create a Neon PostgreSQL database and configure these environment variables in the Vercel project:

- `DATABASE_URL`: the pooled Neon connection URL for application traffic.
- `DIRECT_DATABASE_URL`: the unpooled Neon connection URL for Prisma migrations.
- `AUTH_SECRET`: a long, random secret used to sign session cookies.

Vercel uses the `vercel-build` script to generate Prisma Client, apply migrations, and build the Next.js app.

### Payments roadmap

Before handling real payments, replace the mock functions in `src/lib/payments.ts` with Stripe Connect (or another suitable provider). Add connected-account onboarding, payment-intent creation, webhook signature verification, idempotency, refunds and dispute handling. Do not treat the current mock state as a real escrow or payment service.

### Safety note

Travelers must comply with applicable customs, import and airline rules, can refuse any item, and should inspect every item before packing. Share My Bag does not determine whether an item can legally travel.
