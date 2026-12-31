import React from "react";
import Link from "next/link";
import { and, count, eq } from "drizzle-orm";
import { LogOut, Search, Shield, Users } from "lucide-react";
import { db } from "@/db";
import { messages, type User } from "@/db/schema";
import { siteConfig } from "@/lib/site-config";
import { logoutAction } from "@/app/actions/auth";

interface AppShellProps {
  user: User;
  activeNav?:
    | "home"
    | "browse"
    | "friends"
    | "bulletins"
    | "albums"
    | "blogs"
    | "groups"
    | "mail"
    | "profile"
    | "edit"
    | "theme"
    | "layouts"
    | "music"
    | "account"
    | "invites"
    | "admin-users";
  children: React.ReactNode;
}

export async function AppShell({ user, activeNav, children }: AppShellProps) {
  const [unreadRes] = await db
    .select({ value: count() })
    .from(messages)
    .where(
      and(
        eq(messages.recipientId, user.id),
        eq(messages.isRead, false),
        eq(messages.deletedByRecipient, false)
      )
    );
  const unreadMailCount = unreadRes?.value ?? 0;

  const navItems: Array<{
    key: string;
    label: string;
    href: string;
    badge?: number;
  }> = [
    { key: "home", label: "Home", href: "/home" },
    { key: "browse", label: "Browse", href: "/browse" },
    { key: "friends", label: "Friends", href: "/friends" },
    { key: "mail", label: "Mail", href: "/mail", badge: unreadMailCount },
    { key: "bulletins", label: "Bulletins", href: "/bulletins" },
    { key: "albums", label: "Albums", href: "/albums" },
    { key: "blogs", label: "Blogs", href: "/blogs" },
    { key: "groups", label: "Groups", href: "/groups" },
    { key: "profile", label: "Profile", href: `/u/${user.username}` },
    { key: "edit", label: "Edit", href: "/settings/profile" },
    { key: "theme", label: "Themes", href: "/settings/theme" },
    { key: "layouts", label: "Layouts", href: "/layouts" },
    { key: "music", label: "Music", href: "/settings/music" },
    { key: "account", label: "Account", href: "/settings/account" },
    ...(user.role === "admin"
      ? [
          { key: "invites", label: "Invites", href: "/admin/invites" },
          { key: "admin-users", label: "Admin", href: "/admin/users" },
        ]
      : []),
  ];

  return (
    <div className="os-shell flex flex-col">
      {/* Iconic 2006 Deep Blue Header */}
      <header
        style={{ backgroundColor: "var(--os-nav-bg)" }}
        className="text-white px-3 sm:px-5 py-2.5 border-b border-[#001a4d]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/home"
            className="flex items-center gap-2 text-white hover:text-[#ffcc99] hover:no-underline"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-white text-[#003399] font-extrabold text-sm shadow-xs">
              <Users className="w-4 h-4" />
            </span>
            <div className="leading-tight">
              <span className="text-[19px] font-bold tracking-tight block">
                {siteConfig.name}
                {siteConfig.suffix && (
                  <span className="text-[#ffcc99] text-[11px] font-normal ml-1">
                    {siteConfig.suffix}
                  </span>
                )}
              </span>
              <span className="text-[10px] text-[#b8d4f4] block -mt-0.5">
                {siteConfig.tagline}
              </span>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <form action="/browse" method="GET" className="flex items-center gap-1 flex-1 sm:flex-initial">
              <input
                type="text"
                name="q"
                placeholder="Search friends..."
                aria-label="Search friends"
                className="bg-white text-[#1a1a1a] text-[16px] sm:text-[12px] px-2 py-1 rounded-[2px] border border-[#001a4d] flex-1 min-w-[120px] sm:w-48 focus:outline-2 focus:outline-[#ffcc99]"
              />
              <button
                type="submit"
                className="bg-[#6699cc] hover:bg-[#5588bb] text-white text-[11px] font-bold px-2.5 py-1 rounded-[2px] border border-[#001a4d] inline-flex items-center gap-1 cursor-pointer"
              >
                <Search className="w-3 h-3" />
                Find
              </button>
            </form>

            <div className="flex items-center gap-2 text-[11px] text-[#d5e8fb]">
              <Link
                href={`/u/${user.username}`}
                className="text-white font-bold hover:text-[#ffcc99]"
              >
                {user.displayName}
              </Link>
              {user.role === "admin" && (
                <Link
                  href="/admin/users"
                  title="Network Founder / Admin"
                  className="inline-flex items-center gap-0.5 bg-[#ffcc99] text-[#002266] px-1.5 py-0.5 rounded-[2px] text-[10px] font-bold hover:no-underline"
                >
                  <Shield className="w-2.5 h-2.5" />
                  Admin
                </Link>
              )}
              <span className="text-[#6699cc]">|</span>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="text-[#d5e8fb] hover:text-[#ffcc99] inline-flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0 text-[11px]"
                >
                  <LogOut className="w-3 h-3" />
                  Log Out
                </button>
              </form>
            </div>
          </div>
        </div>
      </header>

      {/* Iconic Light Blue Sub-Nav */}
      <nav
        style={{
          backgroundColor: "var(--os-subnav-bg)",
          borderBottom: "1px solid var(--os-subnav-border)",
          WebkitOverflowScrolling: "touch",
        }}
        className="px-3 sm:px-5 py-2 sm:py-1.5 overflow-x-auto sm:overflow-visible"
        aria-label="Primary navigation"
      >
        <ul className="flex items-center sm:flex-wrap gap-x-1 gap-y-1 m-0 p-0 list-none text-[12.5px] sm:text-[11.5px] whitespace-nowrap">
          {navItems.map((item, idx) => {
            const isActive = activeNav === item.key;
            return (
              <React.Fragment key={item.key}>
                {idx > 0 && <li className="text-[#274d75] select-none">|</li>}
                <li>
                  <Link
                    href={item.href}
                    className={`px-1.5 py-0.5 rounded-[2px] inline-flex items-center gap-1 ${
                      isActive
                        ? "bg-[#003399] text-white font-bold hover:text-white hover:no-underline"
                        : "text-white font-semibold hover:text-[#fff2cc]"
                    }`}
                  >
                    {item.label}
                    {item.badge && item.badge > 0 ? (
                      <span className="bg-[#ff6600] text-white text-[9.5px] font-bold px-1 rounded-[2px]">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              </React.Fragment>
            );
          })}
        </ul>
      </nav>

      {/* Page Body */}
      <main className="flex-1 p-3 sm:p-5">{children}</main>

      {/* Classic Retro Footer */}
      <footer className="border-t border-[#cccccc] bg-[#f4f7fb] px-4 py-3 text-center text-[11px] text-[#555555]">
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 mb-1">
          <Link href="/home">Home</Link>
          <span>|</span>
          <Link href="/browse">Browse</Link>
          <span>|</span>
          <Link href="/friends">Friends</Link>
          <span>|</span>
          <Link href="/mail">Mail</Link>
          <span>|</span>
          <Link href="/bulletins">Bulletins</Link>
          <span>|</span>
          <Link href="/albums">Albums</Link>
          <span>|</span>
          <Link href="/blogs">Blogs</Link>
          <span>|</span>
          <Link href="/groups">Groups</Link>
          <span>|</span>
          <Link href="/layouts">Layouts</Link>
        </div>
        <div>
          ©2006–{new Date().getFullYear()} {siteConfig.name} · Invite-Only · Zero Algorithms ·
          Open-Source Community Edition
        </div>
      </footer>
    </div>
  );
}
