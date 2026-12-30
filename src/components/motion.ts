import { pointer } from "./pointer";
import { motion } from "@/config/motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
export function start() {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion:no-preference)", () => {
    const split = new SplitText(".hero h1 span", {
      type: "lines",
      mask: "lines",
      aria: "none",
    });
    gsap.from(split.lines, {
      yPercent: 105,
      stagger: 0.09,
      duration: 0.7,
      ease: "power3.out",
    });
    gsap.from(".still img", {
      scale: 1.065,
      duration: 1.08,
      ease: motion.ease,
    });
    gsap.from(".inside img", {
      clipPath: "inset(12% 10%)",
      scale: 1.12,
      scrollTrigger: {
        trigger: ".inside",
        start: "top bottom",
        end: "center center",
        scrub: true,
      },
    });
    const headings = gsap.utils
      .toArray<HTMLElement>(
        "#catalogue h2:not(.kicker),#services h2,.closing h2",
      )
      .map(
        (el) =>
          new SplitText(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (part) =>
              gsap.from(part.lines, {
                yPercent: 100,
                stagger: 0.055,
                duration: 0.6,
                ease: motion.ease,
                scrollTrigger: { trigger: el, start: "top 96%", once: true },
              }),
          }),
      );
    gsap.utils
      .toArray<HTMLElement>(
        "#services figure,#about .split figure,#visit figure",
      )
      .forEach((figure) => {
        const img = figure.querySelector("img");
        if (img)
          gsap.fromTo(
            img,
            { scale: 1.07, yPercent: -2 },
            {
              scale: 1.07,
              yPercent: 2,
              ease: "none",
              scrollTrigger: {
                trigger: figure,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
      });
    gsap.from(".inventory article", {
      y: 14,
      opacity: 0,
      duration: 0.4,
      stagger: 0.045,
      clearProps: "opacity,transform",
      scrollTrigger: { trigger: ".inventory", start: "top 95%", once: true },
    });
    return () => {
      headings.forEach((h) => h.revert());
      split.revert();
    };
  });
  mm.add(motion.fine, pointer);
  mm.add(motion.desktop, () => {
    const lenis = new Lenis({
      lerp: 0.14,
      anchors: { offset: -80 },
      prevent: (n) => !!n.closest("dialog,textarea,.studio"),
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    lenis.on("scroll", ScrollTrigger.update);
    const track = document.querySelector<HTMLElement>(".track")!;
    const panels = gsap.utils.toArray<HTMLElement>(".track article");
    gsap.set(track, { display: "flex" });
    const slide = gsap.to(track, {
      x: () => -track.clientWidth * (panels.length - 1),
      ease: "none",
      scrollTrigger: {
        trigger: "#categories",
        start: "top top",
        pin: true,
        end: () => "+=" + track.clientWidth * 2.6,
        scrub: 0.45,
        invalidateOnRefresh: true,
      },
    });
    panels.slice(1).forEach((panel, index) =>
      gsap.from(panel.querySelector("figure"), {
        scale: index % 2 ? 1.2 : 0.8,
        yPercent: ((index + 1) % 3) * 6,
        scrollTrigger: {
          trigger: panel,
          containerAnimation: slide,
          start: "left right",
          end: "left left",
          scrub: true,
        },
      }),
    );
    const focus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const panel = target.closest("article");
      if (!panel || !target.matches(":focus-visible")) return;
      const trigger = slide.scrollTrigger!;
      track.closest("#categories")!.scrollLeft = 0;
      lenis.scrollTo(
        trigger.start +
          ((trigger.end - trigger.start) * panels.indexOf(panel)) /
            (panels.length - 1),
        { immediate: true },
      );
    };
    track.addEventListener("focusin", focus);
    gsap.fromTo(
      ".paper",
      { y: -95, x: -40, rotation: -15 },
      {
        x: 0,
        y: 175,
        rotation: 0,
        autoAlpha: 0,
        scrollTrigger: {
          trigger: "#prescription",
          start: "center center",
          end: "+=40%",
          pin: true,
          scrub: true,
        },
      },
    );
    ScrollTrigger.refresh();
    const anchor = document.getElementById(location.hash.slice(1));
    if (anchor) lenis.scrollTo(anchor, { immediate: true, offset: -80 });
    return () => {
      lenis.destroy();
      gsap.ticker.remove(tick);
      track.removeEventListener("focusin", focus);
    };
  });
  return () => {
    mm.revert();
  };
}
