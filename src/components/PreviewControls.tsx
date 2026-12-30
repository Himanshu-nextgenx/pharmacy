"use client";
import { useRef, useState, useEffect, type ReactNode } from "react";
import { MagneticLink } from "./Interactions";
import dynamic from "next/dynamic";
import { ArrowUpRight, Menu, X, Pause, Play, Box } from "lucide-react";
import Image from "next/image";
import { pharmacy as p, type Locale } from "@/config/pharmacy";
const Studio = dynamic(() => import("./Studio"), {
  ssr: false,
  loading: () => <span className="loading">3D…</span>,
});
export function Model({ l }: { l: Locale }) {
  const [live, set] = useState(false),
    [failed, fail] = useState(false);
  return (
    <>
      {live && !failed && <Studio />}
      <button
        className="model"
        onClick={() => {
          if (!live && !document.createElement("canvas").getContext("webgl2"))
            fail(true);
          set(!live);
        }}
      >
        <Box size={17} />
        {failed
          ? "WebGL ×"
          : live
            ? l === "en"
              ? "Still image"
              : "फोटो"
            : l === "en"
              ? "View in 3D"
              : "3D में देखें"}
      </button>
    </>
  );
}
export function Brand({ l }: { l: Locale }) {
  return (
    <a className="brand" href="#home">
      <Image src={p.logo} width={42} height={42} alt="" />
      <span>
        {p.name}
        <small>{p.descriptor[l]}</small>
      </span>
    </a>
  );
}
export function Navigation({ l }: { l: Locale }) {
  const [open, set] = useState(false);
  const hi = l === "hi";
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const el = bar.current!;
    const toggle = el.querySelector<HTMLButtonElement>(".menu")!;
    const query = matchMedia("(min-width:1101px)");
    const close = () => set(false);
    query.addEventListener("change", close);

    el.querySelector<HTMLAnchorElement>("nav a")?.focus({
      preventScroll: true,
    });
    return () => {
      query.removeEventListener("change", close);
      toggle.focus({ preventScroll: true });
    };
  }, [open]);
  const nav = hi
    ? ["दवाइयाँ", "सेवाएँ", "परिचय", "पता"]
    : ["Medicines", "Services", "About", "Visit Us"];
  return (
    <header
      ref={bar}
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
        if (open && e.key === "Tab") {
          const links = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>("a,button"),
          ).filter((el) => el.offsetWidth);
          const first = links[0],
            last = links[links.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <div className="wrap bar">
        <div onClickCapture={() => set(false)}>
          <Brand l={l} />
        </div>
        <nav id="main-menu" className={open ? "opened" : ""}>
          {["catalogue", "services", "about", "visit"].map((s, i) => (
            <MagneticLink key={s} href={"#" + s} onClick={() => set(false)}>
              {nav[i]}
            </MagneticLink>
          ))}
        </nav>
        <a
          className="language"
          href={hi ? "/en" : "/hi"}
          lang={hi ? "en" : "hi"}
          onClick={(e) => {
            e.currentTarget.href =
              (hi ? "/en" : "/hi") + location.search + location.hash;
          }}
        >
          {hi ? "EN" : "हिन्दी"}
        </a>
        <MagneticLink
          className="btn"
          href="#prescription"
          onClick={() => set(false)}
        >
          {hi ? "पर्चे की पूछताछ" : "Prescription Enquiry"}
          <ArrowUpRight />
        </MagneticLink>
        <button
          className="menu"
          aria-controls="main-menu"
          aria-expanded={open}
          aria-label={hi ? "मेन्यू" : "Menu"}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function Ribbon({ l }: { l: Locale }) {
  const [pause, set] = useState(false);
  const list =
    l === "en"
      ? ["Care", "Convenience", "Wellness", "Accessibility"]
      : ["देखभाल", "सुविधा", "स्वास्थ्य", "पहुँच"];
  return (
    <div className={"ribbon " + (pause ? "paused" : "")}>
      <div>
        {[0, 1].map((n) => (
          <div key={n} aria-hidden={!!n}>
            {list.map((w) => (
              <span key={w}>{w} — </span>
            ))}
          </div>
        ))}
      </div>
      <button
        onClick={() => set(!pause)}
        aria-label={
          l === "en" ? (pause ? "Play" : "Pause") : pause ? "चलाएँ" : "रोकें"
        }
      >
        {pause ? <Play /> : <Pause />}
      </button>
    </div>
  );
}
export function Contact({
  l,
  kind,
  children,
}: {
  l: Locale;
  kind: "phone" | "whatsapp" | "map";
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const link =
    kind === "phone"
      ? p.phoneHref
      : kind === "map"
        ? p.mapsUrl
        : p.whatsapp && "https://wa.me/" + p.whatsapp.replace(/\D/g, "");
  return link && (kind === "phone" || !p.demo) ? (
    <a className="line" href={link}>
      {children} <ArrowUpRight />
    </a>
  ) : (
    <>
      <button className="line" onClick={() => ref.current?.showModal()}>
        {children}
        <ArrowUpRight />
      </button>
      <dialog aria-label="Demo" ref={ref}>
        <button
          aria-label={l === "en" ? "Close" : "बंद करें"}
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
        <strong>
          {p.name} · {l === "en" ? "Demo" : "डेमो"}
        </strong>
        <p>
          {l === "en"
            ? "WhatsApp and directions are unavailable in this demo."
            : "इस डेमो में WhatsApp और दिशा की सुविधा उपलब्ध नहीं है।"}
        </p>
      </dialog>
    </>
  );
}
export function FAQ({ items }: { items: string[][] }) {
  const [active, set] = useState(-1);
  return (
    <div>
      {items.map(([q, a], i) => (
        <div className="question" key={i}>
          <h3>
            <button
              aria-expanded={i === active}
              aria-controls={"a" + i}
              onClick={() => set(active === i ? -1 : i)}
            >
              <small>0{i + 1}</small>
              {q}
              <span aria-hidden>+</span>
            </button>
          </h3>
          <div id={"a" + i} aria-hidden={i !== active}>
            <p>{a}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
export function Motion() {
  useEffect(() => {
    const header = document.querySelector("header")!,
      progress = document.querySelector<HTMLElement>("#progress")!;
    const links = Array.from(
      header.querySelectorAll<HTMLAnchorElement>("nav a"),
    );
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main>section"),
    );
    let y = scrollY;
    let current = "";
    let frame = 0;
    function schedule() {
      if (!frame) frame = requestAnimationFrame(scroll);
    }
    function scroll() {
      frame = 0;
      const top = scrollY;
      const height = innerHeight;
      const range = Math.max(1, document.documentElement.scrollHeight - height);
      const section = sections.find(
        (el) => el.getBoundingClientRect().bottom > 100,
      );
      header.classList.toggle("solid", top > 40);
      header.classList.toggle("past", top > height * 0.75);
      if (section) {
        header.classList.toggle(
          "pale",
          !section.classList.contains("dark") && section.id !== "about",
        );
        const id = section.id === "categories" ? "catalogue" : section.id;
        if (id !== current) {
          current = id;
          for (const a of links) {
            if (a.hash === "#" + id) a.setAttribute("aria-current", "location");
            else a.removeAttribute("aria-current");
          }
        }
      }
      if (Math.abs(top - y) > 5) {
        header.classList.toggle("away", top > y && top > 170);
        y = top;
      }
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, top / range))})`;
    }
    scroll();
    window.addEventListener("scroll", schedule, { passive: true });

    const desktop = matchMedia(
      "(min-width:901px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup = () => {},
      version = 0;
    function sync() {
      const n = ++version;
      cleanup();
      cleanup = () => {};
      if (desktop.matches) {
        import("./motion").then(({ start }) => {
          if (n === version) cleanup = start();
        });
      } else if (!reduced.matches) {
        import("./mobileMotion").then(({ start }) => {
          if (n === version) cleanup = start();
        });
      }
    }
    sync();
    reduced.addEventListener("change", sync);
    desktop.addEventListener("change", sync);
    return () => {
      version++;
      cleanup();
      reduced.removeEventListener("change", sync);
      desktop.removeEventListener("change", sync);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, []);
  return (
    <>
      <div id="progress" />
    </>
  );
}
