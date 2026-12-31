import React from "react";
import { requireUser } from "@/lib/auth";
import { parseProfileTheme } from "@/lib/themes";
import { AppShell } from "@/components/AppShell";
import { ThemeStudio } from "./ThemeStudio";

export const dynamic = "force-dynamic";

export default async function ThemeSettingsPage() {
  const user = await requireUser();
  const parsedTheme = parseProfileTheme(user.themeJson);

  return (
    <AppShell user={user} activeNav="theme">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0">
            Pimp-My-Profile Theme Studio (Themes, Patterns &amp; Safe HTML/CSS)
          </h1>
          <p className="text-[12px] text-[#444] mt-1 mb-0">
            Pick a one-click 2006 preset, dial in your own colors/wallpaper/blinkies, or drop in
            safe Custom HTML &amp; CSS—and share your favorite creations with friends &amp; family!
          </p>
        </div>

        <ThemeStudio
          username={user.username}
          displayName={user.displayName}
          initialTheme={parsedTheme}
          initialCustomCss={user.customCss}
          initialCustomHtmlBanner={user.customHtmlBanner}
          initialPlainViewDefault={user.plainViewDefault}
        />
      </div>
    </AppShell>
  );
}
