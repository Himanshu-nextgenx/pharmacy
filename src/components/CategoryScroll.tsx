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
    const photos = panels.map((panel) => panel.querySelector("img"));
    const marker = pin.querySelector<HTMLElement>(".categoryRail i")!;
    const steps = panels.length - 1;
    const desktop = matchMedia(motion.desktop);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      previousTime = 0,
      position = 0,
      target = 0;
    let measure = true;
    function paint(time: number) {
      frame = 0;
      if (measure) {
        measure = false;
        const distance = host.offsetHeight - pin.offsetHeight;
        target = Math.min(
          steps,
          Math.max(
            0,
            (-host.getBoundingClientRect().top * steps) / Math.max(1, distance),
          ),
        );
      }
      // Smooth small changes at the same rate on 60 and 120 Hz displays.
      // Anchor jumps and the ends of the sticky section must land immediately.
      const delta = target - position;
      if (previousTime && delta === 0) return;
      if (
        !previousTime ||
        target === 0 ||
        target === steps ||
        Math.abs(delta) > 0.65 ||
        Math.abs(delta) < 0.0005
      ) {
        position = target;
      } else {
        position +=
          delta * (1 - Math.exp(-Math.min(48, time - previousTime) / 48));
        frame = requestAnimationFrame(paint);
      }
      previousTime = time;
      // Give each panel a short reading interval, even during a continuous swipe.
      const index = Math.floor(position);
      const t = Math.min(1, Math.max(0, (position - index - 0.09) / 0.82));
      const x = index + t * t * (3 - 2 * t);
      track.style.translate = -100 * x + "%";
      marker.style.transform = `translate3d(${position * 100}%,0,0)`;
      for (let i = index; i <= index + 1; i++) {
        const photo = photos[i];
        if (!photo) continue;
        const offset = x - i;
        photo.style.transform = `translate3d(${offset * 9}%,0,0) scale(${1 + Math.abs(offset) * 0.2})`;
      }
    }
    function schedule() {
      measure = true;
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
      previousTime = 0;
      measure = true;
      track.style.removeProperty("translate");
      marker.style.removeProperty("transform");
      photos.forEach((photo) => photo?.style.removeProperty("transform"));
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
      marker.style.width = 100 / panels.length + "%";
      paint(performance.now());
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
      <div className="categoryRail" aria-hidden="true">
        <i />
      </div>
    </div>
  );
}
