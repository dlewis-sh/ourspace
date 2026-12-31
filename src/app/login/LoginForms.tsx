"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, KeyRound, LogIn } from "lucide-react";
import { loginAction, type ActionState } from "@/app/actions/auth";
import type { OAuthProviderId } from "@/lib/oauth";
import { OAuthButtons } from "@/components/OAuthButtons";

const initialState: ActionState = {};

export function LoginForms({
  enabledProviders,
  oauthError,
}: {
  enabledProviders: OAuthProviderId[];
  oauthError?: string;
}) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const [inviteCode, setInviteCode] = useState("");
  const router = useRouter();

  function handleInviteGo(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = inviteCode.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/invite/${encodeURIComponent(cleaned)}`);
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
      {/* Left: Classic Nostalgic Intro */}
      <div className="md:col-span-7 space-y-4">
        <div className="os-box">
          <div className="os-orange-bar">Welcome back to the cozy internet of 2006!</div>
          <div className="p-4 space-y-3 text-[12.5px]">
            <p className="m-0">
              <strong>OurSpace</strong> is a private, invite-only social hangout for friends and
              family—built with the charm of classic MySpace and zero tracking, ads, or algorithms.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-[#333] m-0">
              <li>
                <strong>Customize your 2-column profile</strong> with safe classic 2006 HTML, Top
                Friends, Interests, mood, and photo.
              </li>
              <li>
                <strong>Leave Wall Comments &amp; Bulletins</strong> with retro stickers, photos,
                and threaded replies.
              </li>
              <li>
                <strong>Private &amp; Invite-Only:</strong> Sign in with email/password or
                Google, GitHub, or Discord (never Facebook!).
              </li>
            </ul>
            <div className="pt-2 border-t border-[#d9e7f5] flex flex-wrap items-center justify-between gap-2.5">
              <span className="text-[12px] text-[#335577]">
                Just visiting? Try themes, Top 8, music &amp; stickers with no login:
              </span>
              <Link href="/demo" className="os-btn os-btn-primary">
                <Compass className="w-3.5 h-3.5" />
                Take the Interactive Demo Tour &raquo;
              </Link>
            </div>
          </div>
        </div>

        {/* Invite Code Entry Box */}
        <div className="os-alert-box p-4">
          <div className="flex items-center gap-1.5 font-bold text-[#cc5500] text-[13px] mb-1.5">
            <KeyRound className="w-4 h-4" />
            Have an Invite Code?
          </div>
          <p className="text-[12px] text-[#444] mt-0 mb-2.5">
            OurSpace is invite-only. Enter the code your friend or family member sent you to create
            your profile:
          </p>
          <form onSubmit={handleInviteGo} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="e.g. AB12-CD34"
              className="os-input uppercase font-mono sm:max-w-[220px]"
            />
            <button type="submit" className="os-btn os-btn-orange">
              Join with Invite Code
            </button>
          </form>
        </div>
      </div>

      {/* Right: Iconic MySpace Member Login Box */}
      <div className="md:col-span-5">
        <div className="os-box">
          <div className="os-box-header flex items-center gap-1.5">
            <LogIn className="w-3.5 h-3.5" />
            Member Login
          </div>
          <div className="p-4 space-y-3.5 bg-[#f9fbfe]">
            {(oauthError || state.error) && (
              <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-2.5 py-2 text-[12px] font-semibold">
                {oauthError || state.error}
              </div>
            )}

            <form action={formAction} className="space-y-3">
              <div>
                <label
                  htmlFor="identifier"
                  className="block text-[12px] font-bold text-[#003399] mb-1"
                >
                  Email or Username:
                </label>
                <input
                  id="identifier"
                  name="identifier"
                  required
                  autoComplete="username"
                  placeholder="you@example.com or username"
                  className="os-input"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-[12px] font-bold text-[#003399] mb-1"
                >
                  Password:
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  className="os-input"
                />
              </div>

              <div className="pt-1">
                <button type="submit" disabled={isPending} className="os-btn os-btn-primary w-full">
                  {isPending ? "Signing in..." : "LOG IN"}
                </button>
              </div>
            </form>

            <OAuthButtons providers={enabledProviders} mode="login" />

            <p className="text-[11px] text-[#666] text-center m-0 pt-1">
              Forgot your password? Ask the family admin for a quick one-time reset link!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
