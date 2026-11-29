import { redirect } from "next/navigation";

/** Old owner-login URL → the single website login. */
export default function AdminLoginRedirect() {
  redirect("/login?next=/admin");
}
