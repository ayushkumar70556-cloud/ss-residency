import "server-only";
import bcrypt from "bcryptjs";
import { connectDB } from "./db";
import { Admin } from "./models";

const envEmail = () => process.env.ADMIN_EMAIL?.toLowerCase().trim() || "";
const envPass = () => (process.env.ADMIN_PASSWORD || "").trim();

/**
 * Owner login.
 *  - The password saved in the database (changeable from Admin → Settings) always works.
 *  - The ADMIN_PASSWORD env var also works as a recovery password: logging in with it creates the
 *    owner account if missing. Forgot the password? Change ADMIN_PASSWORD in Vercel, redeploy, log in.
 */
export async function checkAdminCredentials(email: string, password: string) {
  await connectDB();
  const e = email.toLowerCase().trim();
  const pw = password.trim();
  const admin = await Admin.findOne({ email: e });
  if (admin && (await bcrypt.compare(pw, admin.passwordHash))) return admin;

  const ee = envEmail(), ep = envPass();
  if (ee && ep.length >= 8 && e === ee && pw === ep) {
    if (admin) return admin;
    return Admin.create({ email: ee, passwordHash: await bcrypt.hash(ep, 12), name: "Owner" });
  }
  return null;
}

export async function isAdminEmail(email: string) {
  await connectDB();
  const e = email.toLowerCase().trim();
  return Boolean((await Admin.exists({ email: e })) || e === envEmail());
}

/** Non-secret setup diagnostics (no values are exposed). */
export async function adminStatus() {
  await connectDB();
  return {
    db: true,
    adminAccountExists: (await Admin.estimatedDocumentCount()) > 0,
    ownerEmailConfigured: Boolean(envEmail()),
    ownerEmailIsDefault: envEmail() === "ssresidency001@gmail.com",
    recoveryPasswordConfigured: envPass().length >= 8,
  };
}
