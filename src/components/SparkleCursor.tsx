"use client";

import { useEffect } from "react";

const SPARKLES = ["✦", "✧", "★", "·", "✨"];
const COLORS = ["#ff66cc", "#ffcc00", "#7ef9ff", "#c084fc", "#ffffff"];

export function SparkleCursor({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let lastSpawn = 0;

    function handleMove(e: PointerEvent) {
      const now = performance.now();
      if (now - lastSpawn < 55) return;
      lastSpawn = now;

      const el = document.createElement("span");
      el.textContent = SPARKLES[Math.floor(Math.random() * SPARKLES.length)];
      el.style.position = "fixed";
      el.style.left = `${e.clientX + (Math.random() * 14 - 7)}px`;
      el.style.top = `${e.clientY + (Math.random() * 14 - 7)}px`;
      el.style.pointerEvents = "none";
      el.style.zIndex = "9999";
      el.style.fontSize = `${10 + Math.floor(Math.random() * 8)}px`;
      el.style.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      el.style.textShadow = "0 0 4px rgba(255,255,255,0.8)";
      el.style.transition = "transform 650ms ease-out, opacity 650ms ease-out";
      el.style.opacity = "1";
      el.style.userSelect = "none";

      document.body.appendChild(el);
      requestAnimationFrame(() => {
        el.style.transform = `translateY(${16 + Math.random() * 16}px) scale(0.4)`;
        el.style.opacity = "0";
      });

      setTimeout(() => {
        el.remove();
      }, 680);
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
    };
  }, [enabled]);

  return null;
}
