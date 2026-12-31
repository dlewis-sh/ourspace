"use client";

import { useEffect } from "react";
import type { CursorTrailStyle } from "@/lib/themes";

const STYLES: Record<CursorTrailStyle, { symbols: string[]; colors: string[] }> = {
  sparkles: {
    symbols: ["✦", "✧", "★", "·", "✨"],
    colors: ["#ff66cc", "#ffcc00", "#7ef9ff", "#c084fc", "#ffffff"],
  },
  hearts: {
    symbols: ["♥", "♡"],
    colors: ["#ff3366", "#ff66cc", "#e11d48"],
  },
  stars: {
    symbols: ["★", "☆", "✦"],
    colors: ["#ffcc00", "#fff7aa", "#7ef9ff"],
  },
  matrix: {
    symbols: ["0", "1", "▪"],
    colors: ["#00ff66", "#00bb44", "#b1ffbd"],
  },
};

const MAX_PARTICLES = 12;
const SPAWN_INTERVAL_MS = 55;
const LIFETIME_MS = 680;

export function SparkleCursor({
  enabled,
  style = "sparkles",
}: {
  enabled: boolean;
  style?: CursorTrailStyle;
}) {
  useEffect(() => {
    if (!enabled) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(any-pointer: fine)");
    const variant = STYLES[style] ?? STYLES.sparkles;
    const particles = new Map<HTMLSpanElement, { frame: number; timer: number }>();
    let lastSpawn = -Infinity;

    function removeParticle(el: HTMLSpanElement) {
      const particle = particles.get(el);
      if (!particle) return;
      cancelAnimationFrame(particle.frame);
      window.clearTimeout(particle.timer);
      particles.delete(el);
      el.remove();
    }

    function clearParticles() {
      for (const el of particles.keys()) removeParticle(el);
    }

    function handlePreferenceChange() {
      if (reducedMotion.matches || !finePointer.matches) clearParticles();
    }

    function handleMove(e: PointerEvent) {
      if (reducedMotion.matches || !finePointer.matches || e.pointerType === "touch") return;
      const now = performance.now();
      if (now - lastSpawn < SPAWN_INTERVAL_MS || particles.size >= MAX_PARTICLES) return;
      lastSpawn = now;

      const el = document.createElement("span");
      // Decorative particles must not create reading-order or focus noise.
      el.setAttribute("aria-hidden", "true");
      el.dataset.cursorTrail = style;
      el.textContent = variant.symbols[Math.floor(Math.random() * variant.symbols.length)];
      el.style.position = "fixed";
      el.style.left = `${e.clientX + (Math.random() * 14 - 7)}px`;
      el.style.top = `${e.clientY + (Math.random() * 14 - 7)}px`;
      el.style.pointerEvents = "none";
      el.style.zIndex = "9999";
      el.style.fontSize = `${10 + Math.floor(Math.random() * 8)}px`;
      el.style.color = variant.colors[Math.floor(Math.random() * variant.colors.length)];
      el.style.textShadow = "0 0 4px rgba(255,255,255,0.8)";
      el.style.transition = "transform 650ms ease-out, opacity 650ms ease-out";
      el.style.opacity = "1";
      el.style.userSelect = "none";
      if (style === "matrix") el.style.fontFamily = "monospace";

      document.body.appendChild(el);
      const frame = requestAnimationFrame(() => {
        const drift = style === "stars" ? `translateX(${24 + Math.random() * 16}px) ` : "";
        el.style.transform = `${drift}translateY(${16 + Math.random() * 16}px) scale(0.4)`;
        el.style.opacity = "0";
      });
      const timer = window.setTimeout(() => removeParticle(el), LIFETIME_MS);
      particles.set(el, { frame, timer });
    }

    reducedMotion.addEventListener("change", handlePreferenceChange);
    finePointer.addEventListener("change", handlePreferenceChange);
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      reducedMotion.removeEventListener("change", handlePreferenceChange);
      finePointer.removeEventListener("change", handlePreferenceChange);
      clearParticles();
    };
  }, [enabled, style]);

  return null;
}
