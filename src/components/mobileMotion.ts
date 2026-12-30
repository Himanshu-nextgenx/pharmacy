import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function start() {
  gsap.registerPlugin(ScrollTrigger);
  const context = gsap.context(() => {
    if (!location.hash && scrollY === 0) {
      gsap.from(".hero h1 span, .heroCopy p, .heroCopy .actions", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.085,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }
    gsap.to(".still > img", {
      scale: 1.1,
      yPercent: -8,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 0.24,
      },
    });
    gsap.fromTo(
      ".paper",
      { y: -60, xPercent: -5, rotation: -10 },
      {
        y: 58,
        xPercent: 0,
        rotation: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".device",
          start: "top 90%",
          end: "top 28%",
          scrub: 0.18,
        },
      },
    );
    const reveal = (selector: string, distance: number) => {
      gsap.utils.toArray<HTMLElement>(selector).forEach((el) => {
        gsap.from(el, {
          y: distance,
          ease: "power1.out",
          scrollTrigger: {
            trigger: el,
            start: "top 98%",
            end: "top 64%",
            scrub: 0.16,
          },
        });
      });
    };
    reveal(
      "#prescription h2, #catalogue h2, #about h2, #services h2, #visit h2, main > section.wrap > h2, .closing h2",
      44,
    );
    reveal(
      ".search, .question, #services article p, #visit .actions, .closing .actions, footer > .wrap",
      20,
    );
    gsap.utils.toArray<HTMLElement>(".inventory article").forEach((card, i) => {
      gsap.from(card, {
        y: 30,
        scale: 0.96,
        scrollTrigger: {
          trigger: card,
          start: i % 2 ? "top 92%" : "top 98%",
          end: "top 67%",
          scrub: 0.2,
        },
      });
    });
    gsap.utils
      .toArray<HTMLElement>(
        ".inside, #about figure, #services figure, #visit figure, .closing figure",
      )
      .forEach((frame) => {
        const image = frame.querySelector("img");
        if (!image) return;
        gsap.fromTo(
          image,
          { scale: 1.17, yPercent: -5 },
          {
            scale: 1.1,
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.26,
            },
          },
        );
      });
  });
  // Filtering products or opening FAQs changes all later scroll positions.
  const main = document.querySelector("main")!;
  let height = main.offsetHeight;
  const observer = new ResizeObserver(() => {
    if (height === main.offsetHeight) return;
    height = main.offsetHeight;
    ScrollTrigger.refresh(true);
  });
  observer.observe(main);
  return () => {
    observer.disconnect();
    context.revert();
  };
}
