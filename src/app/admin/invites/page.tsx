import React from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { invites } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { formatClassicDate } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { CopyUrlButton } from "@/components/CopyUrlButton";
import { toggleRevokeInviteAction } from "@/app/actions/auth";
import { CreateInviteForm } from "./CreateInviteForm";

export const dynamic = "force-dynamic";

export default async function AdminInvitesPage() {
  const admin = await requireAdmin();

  const allInvites = await db.select().from(invites).orderBy(desc(invites.createdAt));
  const now = Date.now();

  return (
    <AppShell user={admin} activeNav="invites">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0">
            Invite Friends &amp; Family to OurSpace
          </h1>
          <p className="text-[12px] text-[#444] mt-1 mb-0">
            Generate private invite links or codes below. Anyone who joins with a link is
            automatically added as your friend (just like Tom!).
          </p>
        </div>

        <div className="os-box">
          <div className="os-box-header">Create New Invite Link</div>
          <div className="p-4">
            <CreateInviteForm />
          </div>
        </div>

        <div className="os-box">
          <div className="os-box-header">Active &amp; Past Invites ({allInvites.length})</div>
          <div className="overflow-x-auto p-2">
            {allInvites.length === 0 ? (
              <p className="text-[12px] text-[#666] p-3 m-0">No invite links yet.</p>
            ) : (
              <table className="w-full border-collapse text-[12px]">
                <thead>
                  <tr className="bg-[#d5e8fb] text-[#003399] text-left">
                    <th className="p-2 border border-[#b1d0f0]">Code / Link</th>
                    <th className="p-2 border border-[#b1d0f0]">Label</th>
                    <th className="p-2 border border-[#b1d0f0]">Uses</th>
                    <th className="p-2 border border-[#b1d0f0]">Expires</th>
                    <th className="p-2 border border-[#b1d0f0]">Status</th>
                    <th className="p-2 border border-[#b1d0f0]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allInvites.map((inv) => {
                    const expired = inv.expiresAt !== null && inv.expiresAt < now;
                    const maxed = inv.maxUses !== null && inv.usesCount >= inv.maxUses;
                    const active = !inv.revoked && !expired && !maxed;
                    return (
                      <tr key={inv.id} className="odd:bg-white even:bg-[#f7fbff]">
                        <td className="p-2 border border-[#d5e8fb] font-mono font-bold text-[#003399]">
                          {inv.code}
                        </td>
                        <td className="p-2 border border-[#d5e8fb]">{inv.label || "—"}</td>
                        <td className="p-2 border border-[#d5e8fb]">
                          {inv.usesCount} / {inv.maxUses ?? "∞"}
                        </td>
                        <td className="p-2 border border-[#d5e8fb]">
                          {inv.expiresAt ? formatClassicDate(inv.expiresAt) : "Never"}
                        </td>
                        <td className="p-2 border border-[#d5e8fb]">
                          {active ? (
                            <span className="inline-block bg-[#e6fae6] border border-[#22a722] text-[#137a13] px-1.5 py-0.5 text-[10px] font-bold uppercase">
                              Active
                            </span>
                          ) : inv.revoked ? (
                            <span className="inline-block bg-[#fff0f0] border border-[#cc0000] text-[#990000] px-1.5 py-0.5 text-[10px] font-bold uppercase">
                              Revoked
                            </span>
                          ) : expired ? (
                            <span className="inline-block bg-[#f3f4f6] border border-[#999] text-[#555] px-1.5 py-0.5 text-[10px] font-bold uppercase">
                              Expired
                            </span>
                          ) : (
                            <span className="inline-block bg-[#fff8e7] border border-[#ff9933] text-[#cc5500] px-1.5 py-0.5 text-[10px] font-bold uppercase">
                              Used Up
                            </span>
                          )}
                        </td>
                        <td className="p-2 border border-[#d5e8fb]">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <CopyUrlButton
                              relativePath={`/invite/${inv.code}`}
                              label="Copy Link"
                            />
                            <form action={toggleRevokeInviteAction}>
                              <input type="hidden" name="inviteId" value={inv.id} />
                              <input
                                type="hidden"
                                name="revoke"
                                value={inv.revoked ? "false" : "true"}
                              />
                              <button
                                type="submit"
                                className="os-btn !py-1 !px-2 !text-[11px]"
                              >
                                {inv.revoked ? "Restore" : "Revoke"}
                              </button>
                            </form>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
