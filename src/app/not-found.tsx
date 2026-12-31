import React from "react";
import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export default function NotFound() {
  return (
    <PublicShell subtitle="Page Not Found">
      <div className="max-w-md mx-auto os-box">
        <div className="os-box-header">404 — Profile or Page Not Found</div>
        <div className="p-5 space-y-3 text-center">
          <p className="text-[13px] m-0">
            Hmm, we couldn&rsquo;t find that OurSpace page or profile.
          </p>
          <Link href="/home" className="os-btn os-btn-primary">
            Back to OurSpace Home
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
