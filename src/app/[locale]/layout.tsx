import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { pharmacy as p, type Locale } from "@/config/pharmacy";
import "@fontsource-variable/bricolage-grotesque/index.css";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/noto-sans-devanagari/index.css";
import "../globals.css";
import "../refinements.css";
export const generateStaticParams = () => [{ locale: "en" }, { locale: "hi" }];
export const dynamicParams = false;
export type Params = Promise<{ locale: string }>;
export async function generateMetadata({ params }: { params: Params }) {
  const l = (await params).locale as Locale;
  if (!["en", "hi"].includes(l)) notFound();
  const title = p.name + " " + p.descriptor[l] + " · " + p.location[l];
  const description =
    l === "en"
      ? "Explore healthcare essentials, check medicine availability and try a prescription enquiry in our neighbourhood pharmacy demo."
      : "दवाइयाँ और स्वास्थ्य सामग्री खोजें और पर्चे की पूछताछ का डेमो देखें।";
  return {
    title,
    description,
    icons: { icon: p.logo },
    robots: { index: !p.demo, follow: !p.demo },
    ...(p.domain
      ? {
          metadataBase: new URL(p.domain),
          alternates: {
            canonical: "/" + l,
            languages: { en: "/en", hi: "/hi" },
          },
          openGraph: { title, description, images: [p.photos.hero] },
        }
      : { openGraph: { title, description } }),
  };
}
export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Params;
}) {
  const l = (await params).locale as Locale;
  if (!["en", "hi"].includes(l)) notFound();
  const b = p.brand;
  const schema =
    !p.demo && p.address[l] && p.phone && p.domain
      ? {
          "@context": "https://schema.org",
          "@type": "Pharmacy",
          name: p.name + " " + p.descriptor[l],
          address: p.address[l],
          telephone: p.phone,
          url: p.domain,
          image: new URL(p.photos.exterior, p.domain).href,
        }
      : null;
  return (
    <html
      lang={l}
      style={
        {
          ...Object.fromEntries(
            Object.entries(b).map(([k, v]) => ["--" + k, v]),
          ),
          "--display": l === "hi" ? b.hindiHeading : b.heading,
          "--text": l === "hi" ? b.hindiBody : b.body,
        } as CSSProperties
      }
    >
      <body>
        {schema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
            }}
          />
        )}
        {children}
      </body>
    </html>
  );
}
