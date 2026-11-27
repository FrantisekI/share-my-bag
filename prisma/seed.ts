import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { quote } from "../src/lib/pricing";

const prisma = new PrismaClient();

const demoUsers = [
  { name: "Aoife Murphy", email: "demo@sharemybag.test", residenceCountry: "IE" },
  { name: "Mei Chen", email: "mei@sharemybag.test", residenceCountry: "IE" },
  { name: "Kenji Sato", email: "kenji@sharemybag.test", residenceCountry: "IE" },
  { name: "Aisha Rahman", email: "aisha@sharemybag.test", residenceCountry: "IE" },
  { name: "Daniel Costa", email: "daniel@sharemybag.test", residenceCountry: "IE" },
  { name: "Marta Kowalska", email: "marta@sharemybag.test", residenceCountry: "IE" },
];

const tripSpecs = [
  ["CN", "Shanghai", "Dublin", 800, 8, ["alcohol", "tobacco"]],
  ["JP", "Tokyo", "Dublin", 1200, 6, ["liquids", "medicine"]],
  ["IN", "Mumbai", "Cork", 700, 10, ["alcohol", "tobacco", "medicine"]],
  ["BR", "São Paulo", "Dublin", 1600, 7, ["food_snacks", "liquids"]],
  ["PL", "Warsaw", "Galway", 600, 5, ["alcohol", "tobacco"]],
  ["US", "New York", "Dublin", 1800, 9, ["food_snacks", "liquids"]],
  ["GB", "London", "Cork", 500, 6, ["alcohol", "tobacco"]],
  ["NG", "Lagos", "Dublin", 1100, 8, ["medicine", "liquids"]],
  ["TR", "Istanbul", "Galway", 900, 5, ["alcohol"]],
  ["KR", "Seoul", "Dublin", 1500, 7, ["food_snacks", "liquids"]],
  ["ES", "Madrid", "Cork", 550, 4, ["alcohol", "tobacco"]],
  ["PK", "Lahore", "Dublin", 1000, 9, ["medicine", "alcohol"]],
] as const;

const requestSpecs = [
  ["My favourite masala chai", "A loose-leaf tea blend from the shop near my family home. Any fresh pack is lovely.", "food_snacks", "IN", "Dublin", 0.8, 900],
  ["Japanese stationery set", "A small notebook and a set of gel pens, preferably pastel colours.", "other", "JP", "Cork", 0.5, 1600],
  ["K-beauty sunscreen", "Daily SPF from a Korean brand. Please check the expiry date before buying.", "cosmetics", "KR", "Dublin", 0.25, 1800],
  ["Brazilian coffee", "Whole beans, medium roast if possible. A 250g bag is perfect.", "food_snacks", "BR", "Galway", 0.4, 1700],
  ["Polish cookbooks", "A paperback cookbook of regional recipes, new or gently used.", "books", "PL", "Dublin", 0.7, 800],
  ["US baseball cap", "A simple cap from a local team store. One size fits most.", "clothing", "US", "Dublin", 0.3, 2000],
  ["Pakistani embroidered shawl", "A light cotton dupatta in warm colours, nothing fragile.", "clothing", "PK", "Cork", 0.6, 1100],
  ["British tea biscuits", "A small selection of biscuits that are hard to find here.", "food_snacks", "GB", "Dublin", 0.5, 650],
] as const;

async function main() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0 && process.env.SEED_FORCE !== "1") {
    throw new Error("Refusing to seed a non-empty database. Set SEED_FORCE=1 to allow destructive seeding.");
  }

  const passwordHash = await bcrypt.hash("password123", 10);
  const users = [];
  for (const user of demoUsers) {
    users.push(await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, residenceCountry: user.residenceCountry, passwordHash },
      create: { ...user, passwordHash },
    }));
  }

  await prisma.message.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.request.deleteMany();
  await prisma.trip.deleteMany();

  const now = new Date();
  const trips = [];
  for (let index = 0; index < tripSpecs.length; index += 1) {
    const [fromCountry, fromCity, toCity, pricePerKgCents, totalSpareKg, prohibited] = tripSpecs[index];
    const departureDate = new Date(now);
    departureDate.setDate(departureDate.getDate() + 4 + index * 4);
    const arrivalDate = new Date(departureDate);
    arrivalDate.setDate(arrivalDate.getDate() + 1);
    trips.push(await prisma.trip.create({
      data: {
        id: `demo-trip-${index + 1}`,
        travelerId: users[(index + 1) % users.length].id,
        fromCountry,
        fromCity,
        toCountry: "IE",
        toCity,
        airline: ["Aer Lingus", "Emirates", "Qatar Airways", "Lufthansa"][index % 4],
        flightNumber: `${["EI", "EK", "QR", "LH"][index % 4]}${200 + index}`,
        departureDate,
        arrivalDate,
        pricePerKgCents,
        totalSpareKg,
        remainingKg: totalSpareKg,
        prohibited: JSON.stringify(prohibited),
        notes: ["Happy to meet near the city centre.", "Please message me to coordinate pickup.", "I can bring small, well-sealed items."][index % 3],
      },
    }));
  }

  const requests = [];
  for (let index = 0; index < requestSpecs.length; index += 1) {
    const [title, description, category, itemCountry, deliverCity, estWeightKg, maxPricePerKgCents] = requestSpecs[index];
    const neededBy = new Date(now);
    neededBy.setDate(neededBy.getDate() + 20 + index * 5);
    requests.push(await prisma.request.create({
      data: {
        id: `demo-request-${index + 1}`,
        shopperId: users[index % users.length].id,
        title,
        description,
        category,
        itemCountry,
        deliverCountry: "IE",
        deliverCity,
        estWeightKg,
        maxPricePerKgCents,
        neededBy,
        itemUrl: index === 2 ? "https://example.com/sunscreen" : null,
      },
    }));
  }

  const bookingSpecs = [
    { status: "PENDING", initiatedBy: "SHOPPER", tripIndex: 0, shopperIndex: 0, weightKg: 1.2, category: "clothing", itemDescription: "A wool scarf from Shanghai" },
    { status: "ACCEPTED", initiatedBy: "TRAVELER", tripIndex: 1, shopperIndex: 1, weightKg: 0.8, category: "books", itemDescription: "A Japanese design book" },
    { status: "PAID", initiatedBy: "SHOPPER", tripIndex: 2, shopperIndex: 2, weightKg: 1.5, category: "food_snacks", itemDescription: "Homemade spice packets" },
    { status: "DELIVERED", initiatedBy: "SHOPPER", tripIndex: 3, shopperIndex: 3, weightKg: 0.6, category: "clothing", itemDescription: "A handmade tote bag" },
    { status: "COMPLETED", initiatedBy: "TRAVELER", tripIndex: 4, shopperIndex: 4, weightKg: 1, category: "books", itemDescription: "Polish poetry collection" },
  ] as const;
  for (let index = 0; index < bookingSpecs.length; index += 1) {
    const spec = bookingSpecs[index];
    const trip = trips[spec.tripIndex];
    const price = quote(spec.weightKg, trip.pricePerKgCents);
    await prisma.booking.create({
      data: {
        id: `demo-booking-${spec.status.toLowerCase()}`,
        tripId: trip.id,
        shopperId: users[spec.shopperIndex].id,
        travelerId: trip.travelerId,
        itemDescription: spec.itemDescription,
        category: spec.category,
        weightKg: spec.weightKg,
        pricePerKgCents: trip.pricePerKgCents,
        ...price,
        status: spec.status,
        initiatedBy: spec.initiatedBy,
        requestId: index === 1 ? requests[1].id : null,
      },
    });
    if (["ACCEPTED", "PAID", "DELIVERED", "COMPLETED"].includes(spec.status)) {
      await prisma.trip.update({
        where: { id: trip.id },
        data: { remainingKg: { decrement: spec.weightKg } },
      });
    }
  }
  console.log(`Seeded ${users.length} users, ${trips.length} trips, ${requests.length} requests, and ${bookingSpecs.length} bookings.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
