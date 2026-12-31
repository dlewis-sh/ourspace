import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, hasAnyUsers } from "@/lib/auth";
import { getEnabledOAuthProviders } from "@/lib/oauth";
import { PublicShell } from "@/components/PublicShell";
import { LoginForms } from "./LoginForms";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oauth_error?: string }>;
}) {
  if (!(await hasAnyUsers())) {
    redirect("/setup");
  }
  const user = await getCurrentUser();
  if (user) {
    redirect("/home");
  }

  const { oauth_error } = await searchParams;
  const enabledProviders = getEnabledOAuthProviders();

  return (
    <PublicShell>
      <LoginForms enabledProviders={enabledProviders} oauthError={oauth_error} />
    </PublicShell>
  );
}
