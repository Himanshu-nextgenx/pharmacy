"use client";
import { useState, useRef, type ComponentProps } from "react";
import Image from "next/image";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { pharmacy as p, type Locale } from "@/config/pharmacy";
export function MagneticButton({
  children,
  ...props
}: ComponentProps<"button">) {
  return (
    <button data-magnet="" {...props}>
      <span>{children}</span>
    </button>
  );
}
export function MagneticLink({ children, ...props }: ComponentProps<"a">) {
  return (
    <a data-magnet="" {...props}>
      <span>{children}</span>
    </a>
  );
}

export function Categories({ l }: { l: Locale }) {
  const [active, set] = useState(0);
  const start = useRef<number | null>(null);
  const cats = p.categories;
  const hi = l === "hi";
  function step(d: number) {
    set((i) => (i + d + cats.length) % cats.length);
  }
  return (
    <section id="categoryPicker" data-active={active}>
      <div className="wrap showcase">
        <div>
          <h2 className="kicker">
            {hi ? "हमारी फार्मेसी" : "Explore our pharmacy"}
          </h2>
          <div className="choices">
            {cats.map(({ name, id }) => (
              <a
                href={"?category=" + id + "#catalogue"}
                key={id}
                data-selected={active === id}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") set(id);
                }}
                onFocus={() => set(id)}
              >
                <small>0{id + 1}</small>
                <span>{name[l]}</span>
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </div>
        <div className="panel">
          <div
            className="plate"
            data-drag=""
            onPointerDown={(e) => {
              start.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerCancel={() => (start.current = null)}
            onPointerUp={(e) => {
              if (start.current !== null) {
                const dx = e.clientX - start.current;
                if (Math.abs(dx) > 35) step(dx < 0 ? 1 : -1);
              }
              start.current = null;
            }}
          >
            {cats.map((c) => (
              <Image
                draggable={false}
                key={c.id}
                src={c.image}
                fill
                sizes="(max-width:900px) 90vw,42vw"
                alt=""
                data-show={active === c.id}
              />
            ))}
          </div>
          <div className="panelNav">
            <a href={"?category=" + active + "#catalogue"} aria-live="polite">
              {cats[active].name[l]} ↗
            </a>
            <button
              onClick={() => step(-1)}
              aria-label={hi ? "पिछला" : "Previous category"}
            >
              <ArrowLeft />
            </button>
            <button
              onClick={() => step(1)}
              aria-label={hi ? "अगला" : "Next category"}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
