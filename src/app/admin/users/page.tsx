import React from "react";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { Shield, Users } from "lucide-react";
import { db } from "@/db";
import { announcements, oauthAccounts, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { formatClassicDate, isUserOnline } from "@/lib/format";
import { ALLOWED_OAUTH_PROVIDERS, getEnabledOAuthProviders, OAUTH_PROVIDER_META } from "@/lib/oauth";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { OnlineBadge } from "@/components/OnlineBadge";
import { toggleUserRoleAction } from "@/app/actions/admin";
import { AdminAnnouncementForm } from "./AdminAnnouncementForm";
import { ResetLinkButton } from "./ResetLinkButton";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await requireAdmin();

  const [allUsers, allOAuth, latestAnnouncements] = await Promise.all([
    db.select().from(users).orderBy(desc(users.createdAt)),
    db.select().from(oauthAccounts),
    db.select().from(announcements).orderBy(desc(announcements.updatedAt)).limit(1),
  ]);

  const providersByUser = new Map<string, string[]>();
  for (const oa of allOAuth) {
    const list = providersByUser.get(oa.userId) ?? [];
    list.push(oa.provider);
    providersByUser.set(oa.userId, list);
  }

  const enabledProviders = getEnabledOAuthProviders();
  const currentAnnouncement = latestAnnouncements[0] ?? null;

  return (
    <AppShell user={admin} activeNav="admin-users">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-[16px] font-bold text-[#cc5500] m-0 flex items-center gap-1.5">
              <Shield className="w-4 h-4" />
              OurSpace Admin Control Panel
            </h1>
            <p className="text-[12px] text-[#444] mt-1 mb-0">
              Manage pinned Home announcements, member roles, one-time password reset links, and
              OAuth provider status.
            </p>
          </div>
          <Link href="/admin/invites" className="os-btn os-btn-orange">
            Manage Invite Links &raquo;
          </Link>
        </div>

        {/* Pinned Family Announcement Editor */}
        <div id="announcement" className="os-box">
          <div className="os-orange-bar">Pinned Family Announcement Banner (Shown on /home)</div>
          <div className="p-4">
            <AdminAnnouncementForm announcement={currentAnnouncement} />
          </div>
        </div>

        {/* Member Management & One-Time Password Reset Links */}
        <div className="os-box">
          <div className="os-box-header flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            Members &amp; Password Reset Links ({allUsers.length})
          </div>
          <div className="overflow-x-auto p-2">
            <table className="w-full border-collapse text-[12px]">
              <thead>
                <tr className="bg-[#d5e8fb] text-[#003399] text-left">
                  <th className="p-2 border border-[#b1d0f0]">Member</th>
                  <th className="p-2 border border-[#b1d0f0]">Email &amp; Logins</th>
                  <th className="p-2 border border-[#b1d0f0]">Role</th>
                  <th className="p-2 border border-[#b1d0f0]">Last Active</th>
                  <th className="p-2 border border-[#b1d0f0]">Admin Actions</th>
                </tr>
              </thead>
              <tbody>
                {allUsers.map((member) => {
                  const linked = providersByUser.get(member.id) ?? [];
                  return (
                    <tr key={member.id} className="odd:bg-white even:bg-[#f7fbff]">
                      <td className="p-2 border border-[#d5e8fb]">
                        <Link
                          href={`/u/${member.username}`}
                          className="flex items-center gap-2 font-bold"
                        >
                          <Avatar src={member.avatarUrl} name={member.displayName} size={36} />
                          <div>
                            <div>{member.displayName}</div>
                            <div className="text-[10.5px] font-normal text-[#666]">
                              @{member.username}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="p-2 border border-[#d5e8fb]">
                        <div>{member.email}</div>
                        <div className="text-[10.5px] text-[#666] mt-0.5">
                          {member.passwordHash ? "Password" : "OAuth-only"}
                          {linked.length > 0 && ` + ${linked.join(", ")}`}
                        </div>
                      </td>
                      <td className="p-2 border border-[#d5e8fb]">
                        <span
                          className={`inline-block px-1.5 py-0.5 text-[10px] font-bold uppercase border ${
                            member.role === "admin"
                              ? "bg-[#ffcc99] border-[#ff9933] text-[#993d00]"
                              : "bg-[#eef5fd] border-[#b1d0f0] text-[#003399]"
                          }`}
                        >
                          {member.role}
                        </span>
                      </td>
                      <td className="p-2 border border-[#d5e8fb]">
                        {isUserOnline(member.lastActiveAt) ? (
                          <OnlineBadge compact />
                        ) : (
                          formatClassicDate(member.lastActiveAt)
                        )}
                      </td>
                      <td className="p-2 border border-[#d5e8fb]">
                        <div className="space-y-1.5">
                          <ResetLinkButton userId={member.id} displayName={member.displayName} />
                          {member.id !== admin.id && (
                            <form action={toggleUserRoleAction}>
                              <input type="hidden" name="userId" value={member.id} />
                              <input
                                type="hidden"
                                name="role"
                                value={member.role === "admin" ? "member" : "admin"}
                              />
                              <button
                                type="submit"
                                className="text-[11px] text-[#003399] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                              >
                                {member.role === "admin" ? "Demote to Member" : "Make Admin"}
                              </button>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Third-Party OAuth Provider Status */}
        <div className="os-box">
          <div className="os-box-header">
            Third-Party Login Providers (No Facebook!)
          </div>
          <div className="p-4 space-y-2 text-[12px]">
            <p className="m-0 text-[#444]">
              Configure keys in <code className="font-mono">.env.local</code> (see{" "}
              <code className="font-mono">.env.example</code>) to turn on one-tap third-party login
              &amp; invite signup buttons:
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {ALLOWED_OAUTH_PROVIDERS.map((id) => {
                const active = enabledProviders.includes(id);
                const meta = OAUTH_PROVIDER_META[id];
                return (
                  <span
                    key={id}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11.5px] font-bold ${
                      active
                        ? "bg-[#e6fae6] border-[#22a722] text-[#137a13]"
                        : "bg-[#f3f4f6] border-[#cccccc] text-[#666]"
                    }`}
                  >
                    <span>{active ? "●" : "○"}</span>
                    <span>{meta.name}</span>
                    <span className="font-normal text-[10.5px]">
                      ({active ? "Enabled" : "Not Configured"})
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
