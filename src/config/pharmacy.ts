export type Locale = "en" | "hi";
export const words = (en: string, hi: string) => ({ en, hi });
const names =
  "Velora Tablets|Oriven Capsules|Merilo Tablets|Avora Cream|Hand Wash|Face Cleanser|Daily Moisturiser|Face Serum|Baby Lotion|Feeding Bottle|Cotton Towel|Baby Soother|Blood Pressure Monitor|Digital Thermometer|Pulse Oximeter|Digital Scale|Vita Jar|Green Blend|Nutrition Tin|Wellness Drops|First Aid Kit|Gauze Roll|Surgical Tape|Adhesive Plasters".split(
    "|",
  );
const hindi =
  "वेलोरा टैबलेट|ओरिवेन कैप्सूल|मेरिलो टैबलेट|अवोरा क्रीम|हैंड वॉश|फेस क्लेंज़र|मॉइस्चराइज़र|फेस सीरम|बेबी लोशन|दूध की बोतल|सूती तौलिया|बेबी सूदर|ब्लड प्रेशर मॉनिटर|डिजिटल थर्मामीटर|पल्स ऑक्सीमीटर|डिजिटल तराज़ू|विटा जार|ग्रीन ब्लेंड|पोषण पाउडर|वेलनेस ड्रॉप्स|प्राथमिक उपचार किट|गॉज़ रोल|सर्जिकल टेप|पट्टियाँ".split(
    "|",
  );
const categories = [
  words("Medicines", "दवाइयाँ"),
  words("Personal Care", "निजी देखभाल"),
  words("Baby Care", "शिशु देखभाल"),
  words("Healthcare Devices", "स्वास्थ्य उपकरण"),
  words("Wellness", "वेलनेस"),
  words("First Aid", "प्राथमिक उपचार"),
].map((name, id) => ({ name, id, image: "/images/products" + id + ".webp" }));
const phone = "8000752460";
export const pharmacy = {
  defaultLocale: "en" as Locale,
  demo: true,
  name: "Aarogya",
  descriptor: words("Pharmacy", "फार्मेसी"),
  logo: "/cross.svg",
  brand: {
    forest: "#102D26",
    emerald: "#176B50",
    ivory: "#F7F6EF",
    sage: "#C6DACB",
    ink: "#18221E",
    white: "#FFFFFF",
    heading: "Bricolage Grotesque Variable",
    body: "Geist Variable",
    hindiHeading: "Noto Sans Devanagari Variable",
    hindiBody: "Noto Sans Devanagari Variable",
  },
  photos: {
    hero: "/images/hero.webp",
    portrait: "/images/pharmacy.webp",
    interior: "/images/store0.webp",
    review: "/images/store1.webp",
    counter: "/images/store2.webp",
    exterior: "/images/store3.webp",
  },
  location: words("Lucknow, Uttar Pradesh", "लखनऊ, उत्तर प्रदेश"),
  address: words("", ""),
  hours: words("", ""),
  phone,
  phoneHref: "tel:+91" + phone,
  whatsapp: "",
  mapsUrl: "",
  mapEmbed: "",
  domain: "",
  licence: "",
  owner: "",
  pharmacist: "",
  registration: "",
  services: [
    words("Medicine availability", "दवा की उपलब्धता"),
    words("Prescription verification", "पर्चे की जाँच"),
    words("Healthcare essentials", "स्वास्थ्य सामग्री"),
    words("Pharmacy assistance", "फार्मेसी सहायता"),
  ].map((name, id) => ({ id, name, enabled: true })),
  categories,
  catalogue: names.map((en, id) => ({
    id,
    name: words(en, hindi[id]),
    manufacturer: [
      "Elori Labs",
      "Tavo Care",
      "Miri Kids",
      "Forma Medical",
      "Evia Life",
      "Ruvo Care",
    ][Math.floor(id / 4)],
    category: Math.floor(id / 4),
    rx: id < 3,
    image: "/images/item" + id + ".webp",
  })),
};
