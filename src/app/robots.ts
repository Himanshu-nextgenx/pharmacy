import { pharmacy as p } from "@/config/pharmacy";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(!p.demo && p.domain
      ? { sitemap: new URL("/sitemap.xml", p.domain).href }
      : {}),
  };
}
