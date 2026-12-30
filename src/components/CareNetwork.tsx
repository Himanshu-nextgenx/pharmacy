"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Search,
  PackageSearch,
  Store,
  HeartHandshake,
  Users,
} from "lucide-react";
import type { Locale } from "@/config/pharmacy";
import type { gsap } from "gsap";

// Route each cable through the gutter, with two rounded right angles.
function route(a: HTMLElement, b: HTMLElement, horizontal: boolean) {
  const cx = (n: HTMLElement) => n.offsetLeft + n.offsetWidth / 2;
  const cy = (n: HTMLElement) => n.offsetTop + n.offsetHeight / 2;
  const direction = Math.sign(horizontal ? cx(b) - cx(a) : cy(b) - cy(a));
  const start = horizontal
    ? a.offsetLeft + (direction > 0 ? a.offsetWidth : 0)
    : a.offsetTop + (direction > 0 ? a.offsetHeight : 0);
  const end = horizontal
    ? b.offsetLeft + (direction < 0 ? b.offsetWidth : 0)
    : b.offsetTop + (direction < 0 ? b.offsetHeight : 0);
  const from = horizontal ? cy(a) : cx(a) + a.offsetWidth * 0.12,
    to = horizontal ? cy(b) : cx(b) - b.offsetWidth * 0.12;
  const mid = (start + end) / 2;
  const radius = Math.min(
    21,
    Math.abs(end - start) * 0.35,
    Math.abs(to - from) * 0.45,
  );
  const r = radius * direction,
    s = radius * Math.sign(to - from);
  const point = (u: number, v: number) =>
    horizontal ? u + " " + v : v + " " + u;
  return (
    "M" +
    point(start, from) +
    " L" +
    point(mid - r, from) +
    " Q" +
    point(mid, from) +
    " " +
    point(mid, from + s) +
    " L" +
    point(mid, to - s) +
    " Q" +
    point(mid, to) +
    " " +
    point(mid + r, to) +
    " L" +
    point(end, to)
  );
}

export function CareNetwork({ l }: { l: Locale }) {
  const [optIn, setOptIn] = useState(false);
  const root = useRef<HTMLElement>(null);
  const t = (en: string, hi: string) => (l === "en" ? en : hi);
  const nodes = [
    {
      Icon: Search,
      title: t("Medicine Search", "दवा की खोज"),
      body: t(
        "Find an item by name or manufacturer.",
        "नाम या निर्माता से दवा खोजें।",
      ),
      href: "#catalogue",
    },
    {
      Icon: PackageSearch,
      title: t("Stock Availability", "स्टॉक की जानकारी"),
      body: t("Ask the team to confirm stock.", "स्टॉक की पुष्टि करें।"),
      href: "#catalogue",
    },
    {
      Icon: Store,
      title: t("Pharmacy Connect", "फार्मेसी से संपर्क"),
      body: t("Check what prescription you need.", "पर्चे की ज़रूरत पूछें।"),
      href: "#prescription",
    },
    {
      Icon: HeartHandshake,
      title: t("Patient Care", "मरीज़ की देखभाल"),
      body: t("Plan your visit after confirmation.", "पुष्टि के बाद स्टोर आएँ।"),
      href: "#visit",
    },
    {
      Icon: Users,
      title: t("Family Care", "परिवार की देखभाल"),
      body: t(
        "Explore everyday essentials for your family.",
        "परिवार के लिए ज़रूरी सामान देखें।",
      ),
      href: "#categories",
    },
  ];
  useEffect(() => {
    const host = root.current!,
      panel = host.querySelector<HTMLElement>(".carePin")!,
      board = host.querySelector<HTMLElement>(".circuit")!;
    const cards = Array.from(board.querySelectorAll<HTMLElement>(".node"));
    const fill = host.querySelector<HTMLElement>(".careProgress i")!;
    const traces = Array.from(board.querySelectorAll<SVGPathElement>(".trace"));
    const pulses = Array.from(
      board.querySelectorAll<SVGPathElement>(".signal"),
    );
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const phone = matchMedia("(max-width: 1000px), (pointer:coarse)");
    const lengths: number[] = [];
    const paintedSteps: number[] = [];
    let lastProgress = -1;
    const clamp = (value: number) => Math.max(0, Math.min(1, value));
    function paintTouch(progress: number) {
      if (progress === lastProgress) return;
      lastProgress = progress;
      fill.style.transform = `scaleX(${progress})`;
      traces.forEach((path, i) => {
        const step = clamp(progress * 4 - i);
        if (paintedSteps[i] === step) return;
        paintedSteps[i] = step;
        const drawn = clamp(step / 0.65);
        const arrival = clamp((step - 0.65) / 0.22);
        const reveal = 1 - (1 - arrival) ** 3;
        const pulse = clamp((step - 0.65) / 0.35);
        const length = lengths[i];
        const card = cards[i + 1];
        path.style.strokeDashoffset = String(length * (1 - drawn));
        card.style.opacity = String(reveal);
        card.style.visibility = reveal > 0 ? "visible" : "hidden";
        card.style.transform = `translate3d(0,${(1 - reveal) * 9}px,0) scale(${0.97 + reveal * 0.03})`;
        card.style.borderColor =
          pulse > 0 && pulse < 1
            ? `rgba(20, 132, 91, ${0.2 + 0.6 * Math.sin(Math.PI * pulse)})`
            : "";
        pulses[i].style.strokeDashoffset = String(10 - (length + 10) * pulse);
        pulses[i].style.opacity = String(
          Math.min(1, pulse * 7, (1 - pulse) * 7),
        );
      });
    }
    let frame = 0,
      disposed = false,
      timeline: gsap.core.Timeline | undefined;
    const update = () => {
      frame = 0;
      if (media.matches && !optIn) return;
      const distance = host.offsetHeight - panel.offsetHeight;
      const progress = clamp(
        -host.getBoundingClientRect().top / Math.max(1, distance),
      );
      if (phone.matches) paintTouch(progress);
      else timeline?.progress(progress);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      paintedSteps.length = 0;
      lastProgress = -1;
      const mobile =
        getComputedStyle(board).getPropertyValue("--fold").trim() === "1";
      traces.forEach((path, i) => {
        const d = route(cards[i], cards[i + 1], mobile && i % 2 === 0);
        path.setAttribute("d", d);
        pulses[i].setAttribute("d", d);
        for (const line of [path, pulses[i]]) {
          if (phone.matches) line.removeAttribute("pathLength");
          else line.setAttribute("pathLength", "1000");
        }
        if (phone.matches) {
          const len = path.getTotalLength();
          lengths[i] = len;
          path.style.strokeDasharray = len + " " + len;
          pulses[i].style.strokeDasharray = "10 " + (len + 12);
        }
      });
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    observer.observe(panel);
    cards.forEach((c) => observer.observe(c));
    const setup = async () => {
      timeline?.revert();
      timeline = undefined;
      for (const el of [...traces, ...pulses, ...cards])
        el.removeAttribute("style");
      measure();
      if ((media.matches && !optIn) || phone.matches) return;
      const { gsap } = await import("gsap");
      if (disposed || (media.matches && !optIn) || phone.matches || timeline)
        return;
      const scene = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      traces.forEach((wire, i) => {
        const pulse = pulses[i],
          card = cards[i + 1];
        scene
          .fromTo(
            wire,
            { strokeDashoffset: 1000 },
            { strokeDashoffset: 0, duration: 0.65 },
            i,
          )
          .fromTo(
            card,
            { autoAlpha: 0, y: 6 },
            { autoAlpha: 1, y: 0, duration: 0.18, ease: "power2.out" },
            i + 0.65,
          )
          .fromTo(
            pulse,
            { strokeDashoffset: 90 },
            { strokeDashoffset: -1000, duration: 0.35 },
            i + 0.65,
          )
          .fromTo(
            pulse,
            { opacity: 0 },
            { opacity: 1, duration: 0.045 },
            i + 0.65,
          )
          .to(pulse, { opacity: 0, duration: 0.05 }, i + 0.95);
      });
      timeline = scene;
      measure();
    };
    void setup();
    media.addListener(setup);
    phone.addListener(setup);
    window.addEventListener("pageshow", measure);
    window.visualViewport?.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("scroll", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      media.removeListener(setup);
      phone.removeListener(setup);
      window.removeEventListener("pageshow", measure);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
      timeline?.revert();
    };
  }, [optIn]);
  return (
    <section
      data-motion={optIn ? "enabled" : undefined}
      id="story"
      ref={root}
      aria-labelledby="care-title"
    >
      <div className="carePin">
        <div className="wrap">
          <div className="careTitle">
            <h2 id="care-title">
              {t("From search", "खोज से")} <em>{t("to care.", "देखभाल तक।")}</em>
            </h2>
            <a className="line" href="#catalogue">
              {t("Search medicines", "दवाइयाँ खोजें")} <ArrowUpRight />
            </a>
            <span className="careProgress" aria-hidden="true">
              {t("Scroll", "स्क्रॉल")} ↓
              <span>
                <i />
              </span>
            </span>
            <button
              className="motionChoice"
              aria-pressed={optIn}
              onClick={() => setOptIn(!optIn)}
            >
              {optIn
                ? t("Show all steps", "सभी चरण देखें")
                : t("Enable scroll animation", "स्क्रॉल एनीमेशन चालू करें")}
            </button>
          </div>
          <div className="circuit">
            <svg aria-hidden="true" fill="none">
              {nodes.slice(1).map(({ title }) => (
                <g key={title}>
                  <path className="trace" pathLength="1000" />
                  <path className="signal" pathLength="1000" />
                </g>
              ))}
            </svg>
            {nodes.map(({ Icon, title, body, href }, i) => (
              <a key={title} className={"node node" + i} href={href}>
                <Icon size={23} strokeWidth={1.65} aria-hidden />
                <h3>{title}</h3>
                <p>{body}</p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
