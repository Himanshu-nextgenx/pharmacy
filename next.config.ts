import { pharmacy } from "./src/config/pharmacy";
export default {
  async redirects() {
    return [{ source: "/", destination: "/" + pharmacy.defaultLocale, permanent: false }];
  },
};


