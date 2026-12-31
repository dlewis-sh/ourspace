import React from "react";
import type { Metadata } from "next";
import { DemoTourClient } from "./DemoTourClient";

export const metadata: Metadata = {
  title: "Interactive 2006 Demo & Tour — OurSpace",
  description:
    "Explore OurSpace without signing in: switch 2006 MySpace themes live, test safe custom CSS, play the retro music deck, reorder Top 8, and post demo wall stickers.",
};

export default function DemoPage() {
  return <DemoTourClient />;
}
