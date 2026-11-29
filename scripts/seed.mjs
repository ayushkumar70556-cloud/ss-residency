/**
 * Seeds MongoDB: creates the first admin (bcrypt-hashed) + demo content from src/config.
 * Usage: npm run seed   (reads .env.local / .env)
 * Re-running is safe: existing admin/content is not duplicated.
 */
import "dotenv/config";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
dotenv.config({ path: ".env.local", override: true });

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!MONGODB_URI) throw new Error("MONGODB_URI missing");
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) throw new Error("Set ADMIN_EMAIL and a strong ADMIN_PASSWORD (10+ chars)");

const L = (f) => `/images/${f}.webp`;
const rooms = [
  ["deluxe-room", "Deluxe Room", "A calm, well-appointed room for a comfortable and relaxing stay.", ["wifi", "ac", "private-bathroom", "tv"], [L("room-deluxe"), L("hero-2"), L("gallery-bedroom")]],
  ["family-stay", "Family Stay", "A spacious stay ideal for families and small groups visiting Thiruvalla.", ["wifi", "ac", "family", "private-bathroom"], [L("room-family"), L("room-premium"), L("gallery-dining")]],
  ["holiday-home-stay", "Holiday Home Stay", "A private, home-style stay surrounded by greenery.", ["kitchen", "parking", "family", "wifi"], [L("room-holiday-home"), L("gallery-exterior"), L("gallery-veranda")]],
];

await mongoose.connect(MONGODB_URI);
const db = mongoose.connection.db;

const admins = db.collection("admins");
if (!(await admins.findOne({ email: ADMIN_EMAIL.toLowerCase() }))) {
  await admins.insertOne({ email: ADMIN_EMAIL.toLowerCase(), passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12), name: "Owner", createdAt: new Date(), updatedAt: new Date() });
  console.log("✓ Admin created:", ADMIN_EMAIL);
} else console.log("• Admin already exists");

const acc = db.collection("accommodations");
if ((await acc.countDocuments()) === 0) {
  await acc.insertMany(rooms.map(([slug, name, shortDescription, amenities, images], i) => ({
    slug, name, shortDescription, description: shortDescription + " Room details, inclusions and current rates are shared on enquiry.",
    capacity: "", amenities, price: null, images: images.map((src) => ({ src, alt: `Representative image: ${name}` })),
    published: true, verified: false, order: i + 1, createdAt: new Date(), updatedAt: new Date(),
  })));
  console.log("✓ Demo accommodation seeded (verified=false — confirm with owner)");
} else console.log("• Accommodation already present");

await mongoose.disconnect();
console.log("Done. Gallery & settings use src/config defaults until you change them in /admin.");
