# Share My Bag

Share My Bag is an English-language peer-to-peer luggage-space marketplace MVP for people living in Ireland. Shoppers can find trips from the country an item comes from or post a request; travelers can share spare luggage space and offer on matching requests.

## Requirements

- Node.js 20 LTS
- npm

## Local setup

```bash
nvm install 20
nvm use 20
npm install
cp .env.example .env
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The SQLite database is `prisma/dev.db` and is created by Prisma on the first migration.

### Demo login

- Email: `demo@sharemybag.test`
- Password: `password123`

The seed creates six demo accounts (including `mei@sharemybag.test`, `kenji@sharemybag.test`, `aisha@sharemybag.test`, `daniel@sharemybag.test` and `marta@sharemybag.test`) with the same password.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production app |
| `npm start` | Start the production server |
| `npm run lint` | Run Next.js ESLint checks |
| `npx tsc --noEmit` | Type-check the app |
| `npm test` | Run Vitest unit tests |
| `npx prisma migrate dev --name init` | Apply local SQLite schema migrations |
| `npm run db:seed` | Load demo users, trips, requests and bookings |

## Architecture notes

- Next.js 14 App Router, React 18, TypeScript and Tailwind CSS.
- Prisma with SQLite stores users, trips, requests, bookings and messages.
- Email/password authentication uses bcryptjs and a signed `jose` JWT in an httpOnly cookie. Set a long, random `AUTH_SECRET` outside local development.
- JSON route handlers under `src/app/api` power the account, listing, booking and message flows.
- `src/lib/bookings.ts` owns the pure booking transition rules. Booking updates verify the actor and transition server-side and update luggage capacity inside a Prisma transaction.
- `src/lib/pricing.ts` stores prices in integer euro cents and calculates the shopper-paid 3% service fee. The traveler receives the full subtotal.
- `src/lib/payments.ts` is a mock escrow boundary. “Pay now (test mode)” does not collect real money; release/refund calls are simulated.

## Payments roadmap

Before handling real payments, replace the mock functions in `src/lib/payments.ts` with Stripe Connect (or another suitable provider). Add connected-account onboarding, payment-intent creation, webhook signature verification, idempotency, refunds and dispute handling. Do not treat the current mock state as a real escrow or payment service.

## Safety note

Travelers must comply with applicable customs, import and airline rules, can refuse any item, and should inspect every item before packing. Share My Bag does not determine whether an item can legally travel.
