import gsap from "gsap";
import { motion } from "@/config/motion";

export function pointer() {
  const fast = { duration: motion.fast, ease: motion.ease };
  const light = document.querySelector<HTMLElement>(".glint")!;
  const art = gsap.quickTo(".still>img", "x", {
    duration: 0.65,
    ease: motion.ease,
  });
  const type = gsap.quickTo(".hero h1", "x", {
    duration: 0.6,
    ease: motion.ease,
  });
  let active: HTMLElement | null = null,
    frame = 0,
    event: PointerEvent | null = null;
  let reset: () => void = () => {};
  function change(target: HTMLElement | null) {
    if (active === target) return;
    reset();
    active = target;
    if (!target) {
      reset = () => {};
      return;
    }
    const photo = target.matches(".photoButton");
    const inner = target.querySelector<HTMLElement>(photo ? "img" : "span")!;
    const back = { duration: 0.62, ease: motion.returnEase, overwrite: true };
    const props = photo ? ["rotationY", "rotationX"] : ["x", "y"];
    const [x, y] = props.map((key) => gsap.quickTo(target, key, fast));
    const horizontal = gsap.quickTo(inner, "x", fast),
      vertical = gsap.quickTo(inner, "y", fast);
    reset = () => {
      gsap.to(target, { [props[0]]: 0, [props[1]]: 0, ...back });
      gsap.to(inner, { x: 0, y: 0, ...back });
      target.style.removeProperty("--shade");
    };
    return { x, y, horizontal, vertical, photo };
  }
  let move: ReturnType<typeof change>;
  function draw() {
    frame = 0;
    if (!event) return;
    const { clientX: x, clientY: y } = event;
    const el = document.elementFromPoint(x, y);
    if (
      !el ||
      el.closest(
        "input,textarea,select,dialog,.drop,.studio,iframe,[contenteditable]",
      )
    ) {
      hide();
      return;
    }
    const next = el.closest<HTMLElement>("[data-magnet],.photoButton");
    if (active !== next) move = change(next);
    if (active && move) {
      const r = active.getBoundingClientRect(),
        dx = (x - r.left) / r.width - 0.5,
        dy = (y - r.top) / r.height - 0.5;
      move.x(dx * (move.photo ? 12 : motion.magnet * 1.7));
      move.y(dy * (move.photo ? -12 : motion.magnet * 1.7));
      move.horizontal(dx * 5);
      move.vertical(dy * 5);
      if (move.photo) active.style.setProperty("--shade", -dx * 22 + "px");
    }
    if (el.closest(".hero")) {
      art((x / innerWidth - 0.5) * 19);
      type((0.5 - x / innerWidth) * 10);
      light.style.setProperty(
        "--spot",
        Math.round((x / innerWidth) * 85) + "%",
      );
    }
  }
  function update(e: PointerEvent) {
    if (e.pointerType !== "mouse") {
      hide();
      return;
    }
    event = e;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function hide() {
    change(null);
    event = null;
  }
  function scroll() {
    if (event && !frame) frame = requestAnimationFrame(draw);
  }
  window.addEventListener("pointermove", update);
  window.addEventListener("scroll", scroll);
  document.addEventListener("pointerleave", hide);
  window.addEventListener("blur", hide);
  return () => {
    window.removeEventListener("pointermove", update);
    document.removeEventListener("pointerleave", hide);
    window.removeEventListener("blur", hide);
    window.removeEventListener("scroll", scroll);
    cancelAnimationFrame(frame);

    hide();
  };
}
