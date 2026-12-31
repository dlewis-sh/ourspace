import { redirect } from "next/navigation";
import { getCurrentUser, hasAnyUsers } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function RootPage() {
  const anyUsers = await hasAnyUsers();
  if (!anyUsers) {
    redirect("/setup");
  }
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  redirect("/home");
}
