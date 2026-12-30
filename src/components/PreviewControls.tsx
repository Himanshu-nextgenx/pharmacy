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
      ? p.phone && "tel:" + p.phone
      : kind === "map"
        ? p.mapsUrl
        : p.whatsapp && "https://wa.me/" + p.whatsapp.replace(/\D/g, "");
  return link && !p.demo ? (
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
            ? "Store contact and directions are unavailable for this fictional location."
            : "यह काल्पनिक स्टोर है। संपर्क और दिशा की सुविधा उपलब्ध नहीं है।"}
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
    function scroll() {
      header.classList.toggle("solid", scrollY > 40);
      header.classList.toggle("past", scrollY > innerHeight * 0.75);
      const section = sections.find(
        (el) => el.getBoundingClientRect().bottom > 100,
      );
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
      if (Math.abs(scrollY - y) > 5) {
        header.classList.toggle("away", scrollY > y && scrollY > 170);
        y = scrollY;
      }
      progress.style.transform =
        "scaleX(" +
        scrollY /
          Math.max(1, document.documentElement.scrollHeight - innerHeight) +
        ")";
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });

    const desktop = matchMedia(
      "(min-width:901px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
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
      } else if (
        !location.hash &&
        scrollY === 0 &&
        !matchMedia("(prefers-reduced-motion:reduce)").matches
      ) {
        try {
          if (sessionStorage.getItem("aarogya-intro")) return;
          sessionStorage.setItem("aarogya-intro", "1");
        } catch {}
        document
          .querySelectorAll(".hero h1 span,.still>img,header .brand img")
          .forEach((el, i) =>
            el.animate(
              [
                { clipPath: "inset(0 0 100% 0)", translate: "0 8px" },
                { clipPath: "inset(0)", translate: "0 0" },
              ],
              {
                duration: 580,
                delay: i * 62,
                easing: "cubic-bezier(.2,.8,.2,1)",
              },
            ),
          );
      }
    }
    sync();
    desktop.addEventListener("change", sync);
    return () => {
      version++;
      cleanup();
      desktop.removeEventListener("change", sync);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <>
      <div id="progress" />
    </>
  );
}
