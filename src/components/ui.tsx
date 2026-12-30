import Image from "next/image";
import type { ReactNode } from "react";
import { pharmacy, type Locale } from "@/config/pharmacy";

export function Brand({ locale }: { locale: Locale }) {
  return (
    <a className="brand flex items-center gap-2.5" href={`/${locale}`}>
      <Image src={pharmacy.logo} alt="" width={46} height={46} />
      <span>
        {pharmacy.name}
        <small>{pharmacy.descriptor[locale]}</small>
      </span>
    </a>
  );
}

type ActionProps = { children: ReactNode; outline?: boolean } & (
  { href: string } | { onClick: () => void }
);

export function Action(props: ActionProps) {
  const style = "action" + (props.outline ? " outline-action" : "");
  return "href" in props ? (
    <a href={props.href} className={style}>
      {props.children}
    </a>
  ) : (
    <button type="button" className={style} onClick={props.onClick}>
      {props.children}
    </button>
  );
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="section-heading">{children}</h2>;
}
