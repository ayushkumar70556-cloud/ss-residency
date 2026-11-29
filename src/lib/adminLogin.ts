import "server-only";
import bcrypt from "bcryptjs";
import { connectDB } from "./db";
import { Admin } from "./models";

/**
 * Checks owner/admin credentials. On first run (no admin in the DB yet) the owner account is created
 * from ADMIN_EMAIL / ADMIN_PASSWORD env vars and stored bcrypt-hashed. Returns the admin or null.
 */
export async function checkAdminCredentials(email: string, password: string) {
  await connectDB();
  const e = email.toLowerCase().trim();
  if ((await Admin.estimatedDocumentCount()) === 0) {
    const envEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const envPass = process.env.ADMIN_PASSWORD;
    if (envEmail && envPass && envPass.length >= 10 && e === envEmail && password === envPass) {
      await Admin.create({ email: envEmail, passwordHash: await bcrypt.hash(envPass, 12), name: "Owner" });
    }
  }
  const admin = await Admin.findOne({ email: e });
  if (!admin) return null;
  return (await bcrypt.compare(password, admin.passwordHash)) ? admin : null;
}

export async function isAdminEmail(email: string) {
  await connectDB();
  const e = email.toLowerCase().trim();
  return Boolean((await Admin.exists({ email: e })) || e === process.env.ADMIN_EMAIL?.toLowerCase().trim());
}
