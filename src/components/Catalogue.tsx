"use client";
import { Categories, MagneticButton } from "./Interactions";
import { useLayoutEffect } from "react";
import type { Flip } from "gsap/Flip";
import { useEffect, useState, useRef } from "react";
import { Search, X, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { pharmacy as p, type Locale } from "@/config/pharmacy";
export default function Catalogue({ l }: { l: Locale }) {
  const t = (a: string, b: string) => (l === "en" ? a : b);
  const [filter, set] = useState(-1),
    [query, search] = useState(""),
    [more, expand] = useState(false),
    [item, select] = useState(p.catalogue[0]);
  const grid = useRef<HTMLDivElement>(null);
  const flip = useRef<typeof Flip | null>(null);
  const previous = useRef<ReturnType<typeof Flip.getState> | null>(null);
  useEffect(() => {
    let mounted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        Promise.all([import("gsap/Flip"), import("gsap")]).then(
          ([m, { gsap }]) => {
            if (mounted) {
              gsap.registerPlugin(m.Flip);
              flip.current = m.Flip;
            }
          },
        );
      },
      { rootMargin: "950px" },
    );
    observer.observe(grid.current!);
    return () => {
      observer.disconnect();
      mounted = false;
    };
  }, []);
  function remember() {
    if (
      grid.current &&
      flip.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      previous.current = flip.current.getState(
        grid.current.querySelectorAll("article"),
      );
  }
  useLayoutEffect(() => {
    if (!previous.current || !flip.current || !grid.current) return;
    const anim = flip.current.from(previous.current, {
      targets: grid.current.querySelectorAll("article"),
      duration: 0.35,
      absolute: false,
      ease: "power2.out",
      simple: true,
    });
    previous.current = null;
    return () => {
      anim.progress(1).kill();
    };
  }, [query, filter]);
  function open(v: typeof item) {
    select(v);
    ref.current?.showModal();
  }
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const sync = () => {
      const v = new URLSearchParams(location.search).get("category");
      set(v === null ? -1 : Number(v));
      search("");
      expand(false);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const results = p.catalogue.filter(
    (v) =>
      (filter === -1 || v.category === filter) &&
      [
        v.name.en,
        v.name.hi,
        v.manufacturer,
        ...Object.values(p.categories[v.category].name),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function change(i: number) {
    remember();
    set(i);
    expand(false);
    const url = new URL(location.href);
    if (i < 0) url.searchParams.delete("category");
    else url.searchParams.set("category", String(i));
    history.replaceState(null, "", url);
  }
  return (
    <section id="catalogue" className="wrap space">
      <small>04 / {t("Fictional demo inventory", "काल्पनिक डेमो सूची")}</small>
      <h2>
        {t("Explore the", "हमारी")} <em>{t("pharmacy.", "फार्मेसी।")}</em>
      </h2>
      <label className="search">
        <Search />
        <input
          type="search"
          aria-label={t("Search medicines", "दवा खोजें")}
          placeholder={t(
            "Search products or manufacturers",
            "उत्पाद या निर्माता खोजें",
          )}
          value={query}
          onChange={(e) => {
            remember();
            search(e.target.value);
          }}
        />
      </label>
      <div className="filters">
        {[t("All", "सभी"), ...p.categories.map((c) => c.name[l])].map(
          (name, i) => (
            <button
              key={name}
              aria-pressed={filter === i - 1}
              onClick={() => change(i - 1)}
            >
              {name}
            </button>
          ),
        )}
        <span role="status">
          {results.length} {t("results", "परिणाम")}
        </span>
      </div>
      <details className="picker">
        <summary>{t("Browse by photo", "फोटो से चुनें")}</summary>
        <Categories l={l} />
      </details>
      <div className="inventory" ref={grid}>
        {results.slice(0, more ? undefined : 8).map((v) => (
          <article key={v.id} data-flip-id={"item" + v.id}>
            <button
              className="photoButton"
              aria-label={t("View ", "देखें ") + v.name[l]}
              onClick={() => open(v)}
            >
              <Image src={v.image} width={252} height={252} alt="" />
              <span>{p.categories[v.category].name[l]} ↗</span>
            </button>
            <h3>{v.name[l]}</h3>
            <p>{v.manufacturer}</p>
            {v.rx && (
              <strong>{t("Prescription required", "पर्चा आवश्यक")}</strong>
            )}
            <MagneticButton className="line" onClick={() => open(v)}>
              {t("Enquire", "पूछताछ")}
              <ArrowUpRight />
            </MagneticButton>
          </article>
        ))}
      </div>
      {!results.length && (
        <button
          className="btn"
          onClick={() => {
            change(-1);
            search("");
          }}
        >
          {t("No matches · Reset search", "नहीं मिला · दोबारा खोजें")}
        </button>
      )}
      {results.length > 8 && !more && (
        <button className="btn" onClick={() => expand(true)}>
          {t("View all results", "सभी परिणाम देखें")} +
        </button>
      )}
      <dialog className="drawer" ref={ref} aria-label={item.name[l]}>
        <button
          aria-label={t("Close", "बंद करें")}
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
        <small>{t("Demo enquiry", "डेमो पूछताछ")}</small>
        <Image src={item.image} width={252} height={252} alt="" />
        <h3>{item.name[l]}</h3>
        <p>
          {item.manufacturer} · {p.categories[item.category].name[l]}
        </p>
        <p>
          {t(
            "Is this item available for collection?",
            "क्या यह सामान लेने के लिए उपलब्ध है?",
          )}
        </p>
        {item.rx && (
          <p>
            {t(
              "A pharmacist must verify the prescription before supply.",
              "दवा देने से पहले फार्मासिस्ट पर्चा जाँचेंगे।",
            )}
          </p>
        )}
        <p>
          {t(
            "Sample only. Stock is unconfirmed. No message has been sent.",
            "केवल नमूना। स्टॉक की पुष्टि नहीं हुई है। कोई संदेश नहीं भेजा गया।",
          )}
        </p>
        <a href="#visit" className="line" onClick={() => ref.current?.close()}>
          {t("Store details", "स्टोर का पता")} ↗
        </a>
      </dialog>
    </section>
  );
}
