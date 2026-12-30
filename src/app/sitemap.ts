import { pharmacy as p } from "@/config/pharmacy";
export default function sitemap() {
  return p.demo || !p.domain
    ? []
    : [
        "/en",
        "/hi",
        "/en/privacy",
        "/hi/privacy",
        "/en/terms",
        "/hi/terms",
      ].map((path) => ({ url: new URL(path, p.domain).href }));
}
