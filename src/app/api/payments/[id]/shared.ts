import "server-only";
import { isValidObjectId } from "mongoose";
import { connectDB, hasDb } from "@/lib/db";
import { Enquiry } from "@/lib/models";
import { getUserSession } from "@/lib/userAuth";

/** Loads a booking that belongs to the logged-in guest (or null). */
export async function ownBooking(id: string) {
  if (!hasDb || !isValidObjectId(id)) return null;
  const guest = await getUserSession();
  if (!guest) return null;
  await connectDB();
  const e = await Enquiry.findById(id);
  if (!e || String(e.user) !== guest.sub || e.source === "contact-form") return null;
  return e;
}
