"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "@/config/motion";

export function CategoryScroll({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pin = viewport.current!;
    const host = pin.parentElement!;
    const track = pin.querySelector<HTMLElement>(".track")!;
    const panels = Array.from(track.children);
    const steps = panels.length - 1;
    const desktop = matchMedia(motion.desktop);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function paint() {
      frame = 0;
      const distance = host.offsetHeight - pin.offsetHeight;
      const position = Math.min(
        steps,
        Math.max(
          0,
          (-host.getBoundingClientRect().top * steps) / Math.max(1, distance),
        ),
      );
      // Give each panel a short reading interval, even during a continuous swipe.
      const index = Math.floor(position);
      const t = Math.min(1, Math.max(0, (position - index - 0.14) / 0.72));
      const x = index + t * t * (3 - 2 * t);
      pin.style.setProperty("--slide", -100 * x + "%");
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function focus(event: FocusEvent) {
      const link = event.target;
      if (!(link instanceof HTMLElement) || !link.matches(":focus-visible"))
        return;
      const index = panels.indexOf(link.closest("article")!);
      if (index < 0) return;
      window.scrollTo({
        top:
          scrollY +
          host.getBoundingClientRect().top +
          ((host.offsetHeight - pin.offsetHeight) * index) / steps,
        behavior: "instant",
      });
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      host.removeAttribute("data-slides");
      pin.style.removeProperty("--slide");
      pin.removeEventListener("focusin", focus);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
    }
    function setup() {
      reset();
      if (desktop.matches || reduced.matches || !steps) return;
      host.setAttribute("data-slides", "");
      pin.addEventListener("focusin", focus);
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      window.addEventListener("pageshow", schedule);
      paint();
    }
    setup();
    // Resolve deep links after installing the mobile track's scroll distance.
    if (host.hasAttribute("data-slides") && location.hash) {
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    }
    desktop.addListener(setup);
    reduced.addListener(setup);
    return () => {
      reset();
      desktop.removeListener(setup);
      reduced.removeListener(setup);
    };
  }, []);
  return (
    <div className="categoryViewport" ref={viewport}>
      <div className="track">{children}</div>
    </div>
  );
}
