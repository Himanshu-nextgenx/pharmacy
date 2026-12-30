import { CareNetwork } from "@/components/CareNetwork";
import { CategoryScroll } from "@/components/CategoryScroll";
import { MagneticLink } from "@/components/Interactions";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, ArrowRight } from "lucide-react";
import { pharmacy as p, type Locale } from "@/config/pharmacy";
import {
  Brand,
  Contact,
  FAQ,
  Model,
  Motion,
  Navigation,
  Ribbon,
} from "@/components/PreviewControls";
import Catalogue from "@/components/Catalogue";
import Prescription from "@/components/Prescription";
import type { Params } from "./layout";
function pic(src: string, alt = "") {
  return (
    <Image src={src} alt={alt} fill sizes="(max-width: 800px) 100vw, 52vw" />
  );
}
export default async function Home({ params }: { params: Params }) {
  const l = (await params).locale as Locale;
  const hi = l === "hi",
    t = (a: string, b: string) => (hi ? b : a);
  const f = p.photos;
  const navRx = t("Prescription Enquiry", "पर्चे की पूछताछ"),
    direction = t("Get Directions", "रास्ता देखें"),
    call = t("Call", "कॉल"),
    demo = t("Illustrative store", "नमूना स्टोर");
  const descriptions = hi
    ? [
        "आने से पहले दवा का नाम बताकर स्टॉक की पुष्टि करें।",
        "फार्मासिस्ट जाँचेंगे कि कौन सा पर्चा चाहिए।",
        "देखभाल के उत्पाद और घरेलू उपकरण देखें।",
        "स्टोर पर सामान खोजने में टीम से सहायता लें।",
      ]
    : [
        "Tell the team which product you need and check stock before travelling.",
        "Ask what documentation to bring for the pharmacist to review.",
        "Browse daily care supplies, first aid and home monitoring devices.",
        "Speak with the counter team if you need help finding an item.",
      ];
  const faq = hi
    ? [
        [
          "दवा का स्टॉक कैसे पता करें?",
          "सूची में खोजें और स्टोर से पुष्टि करें। सूची केवल नमूना है।",
        ],
        [
          "क्या पर्चा अपलोड कर सकते हैं?",
          "सिर्फ़ नमूना फ़ाइल चुनें। यह डिवाइस पर ही रहती है।",
        ],
        ["क्या पर्चे वाली दवाइयाँ मिलेंगी?", "स्टॉक और फार्मासिस्ट की जाँच आवश्यक है।"],
        ["क्या होम डिलीवरी है?", "डिलीवरी की पुष्टि नहीं है। स्टोर से पूछें।"],
        ["स्टोर कब खुलता है?", p.hours[l] || "डेमो में समय तय नहीं है।"],
      ]
    : [
        [
          "How do I check availability?",
          "Search the catalogue and ask the store to confirm stock. The demo inventory is fictional.",
        ],
        [
          "Can I upload a prescription?",
          "Use only a sample file here. The preview stays on this device.",
        ],
        [
          "Can I collect prescription medicines?",
          "Collection depends on availability and a pharmacist verifying your prescription.",
        ],
        [
          "Is home delivery available?",
          "Delivery is unconfirmed. Ask the store about your address before making plans.",
        ],
        [
          "When is the store open?",
          p.hours[l] ||
            "This demo has no public opening hours. Check with your local pharmacy before visiting.",
        ],
      ];
  return (
    <div id="home">
      <a href="#catalogue" className="skip">
        {t("Skip to catalogue", "सूची पर जाएँ")}
      </a>
      <Navigation l={l} />
      <Motion />
      <main>
        <section className="hero dark">
          <div className="wrap stage">
            <div className="heroCopy">
              <small>
                <i /> {t("Your neighbourhood pharmacy", "आपके पड़ोस की फार्मेसी")}
              </small>
              <h1>
                {(hi
                  ? ["देखभाल।", "आपके घर", "के पास।"]
                  : ["CARE.", "CLOSER.", "TO HOME."]
                ).map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </h1>
              <div className="actions">
                <MagneticLink className="btn" href="#catalogue">
                  {t("Explore Medicines", "दवाइयाँ देखें")}
                  <ArrowUpRight />
                </MagneticLink>
                <a className="line" href="#prescription">
                  {navRx}
                  <ArrowRight />
                </a>
              </div>
            </div>
            <div className="still">
              <Image
                priority
                fill
                sizes="(max-width:800px) 100vw,55vw"
                src={f.hero}
                alt={t(
                  "Fictional pharmacy packaging on sculpted stone platforms",
                  "मंच पर दवाओं की काल्पनिक पैकिंग",
                )}
              />
              <div className="glint" aria-hidden />
              <Model l={l} />
            </div>
            <a href="#story" className="scroll">
              <ArrowDown size={16} />
              {t("Scroll to explore", "आगे देखें")}
            </a>
          </div>
        </section>
        <Ribbon l={l} />
        <CareNetwork l={l} />
        <section id="categories" aria-label={t("Categories", "श्रेणियाँ")}>
          <CategoryScroll>
            {p.categories.map(({ id, name, image }) => (
              <article key={id} className="split">
                <div>
                  <small>
                    02 / {t("Explore our pharmacy", "हमारी फार्मेसी")} · 0{id + 1}{" "}
                    / 06
                  </small>
                  <h2>{name[l]}</h2>
                  <p>
                    {p.catalogue
                      .filter((item) => item.category === id)
                      .slice(0, 3)
                      .map((item) => item.name[l])
                      .join(" · ")}
                  </p>
                  <MagneticLink
                    className="line"
                    href={"?category=" + id + "#catalogue"}
                  >
                    {t("Explore category", "श्रेणी देखें")}
                    <ArrowUpRight />
                  </MagneticLink>
                </div>
                <figure>{pic(image)}</figure>
              </article>
            ))}
          </CategoryScroll>
        </section>
        <Prescription l={l} />

        <Catalogue l={l} />
        <section id="about">
          <div className="inside dark">
            <Image
              src={f.interior}
              fill
              sizes="100vw"
              alt={t("Illustrative pharmacy interior", "फार्मेसी का उदाहरण चित्र")}
            />
            <h2 className="wrap">
              {t("REAL PEOPLE.", "अपने लोग।")}
              <br />
              {t("LOCAL CARE.", "स्थानीय देखभाल।")}
            </h2>
          </div>
          <div className="wrap split space">
            <figure>{pic(f.portrait)}</figure>
            <div>
              <small>
                05 / {p.name} {p.descriptor[l]}
              </small>
              <h2>
                {t("Behind the", "हमारा")} <em>{t("counter.", "काउंटर।")}</em>
              </h2>
              <p>
                {t(
                  "A neighbourhood pharmacy concept for Lucknow. The counter team helps visitors find essentials and ask about prescriptions. People and premises shown are illustrative.",
                  "लखनऊ के लिए एक नमूना फार्मेसी। टीम ज़रूरी सामान और पर्चे से जुड़े सवालों में सहायता करती है। चित्र काल्पनिक हैं।",
                )}
              </p>
              {[
                [t("Pharmacist", "फार्मासिस्ट"), p.pharmacist],
                [t("Registration", "पंजीकरण"), p.registration],
                [t("Owner", "मालिक"), p.owner],
                [t("Drug licence", "दवा लाइसेंस"), p.licence],
              ]
                .filter(([, val]) => val)
                .map(([key, val]) => (
                  <p key={key} className="detail">
                    {key} · {val}
                  </p>
                ))}
            </div>
          </div>
        </section>
        <section id="services" className="wrap space">
          <small>06 / {t("Our services", "सेवाएँ")}</small>
          {p.services
            .filter((s) => s.enabled)
            .map(({ id, name }) => (
              <article className="split" key={id}>
                <figure>
                  {pic(
                    [f.counter, f.review, p.categories[3].image, f.portrait][
                      id
                    ],
                  )}
                </figure>
                <div>
                  <h2>{name[l]}</h2>
                  <p>{descriptions[id]}</p>
                  <a
                    className="line"
                    href={
                      ["#catalogue", "#prescription", "#categories", "#visit"][
                        id
                      ]
                    }
                  >
                    {
                      [
                        t("Search products", "उत्पाद खोजें"),
                        navRx,
                        t("Browse categories", "श्रेणी देखें"),
                        t("Contact", "संपर्क"),
                      ][id]
                    }{" "}
                    <ArrowUpRight />
                  </a>
                </div>
              </article>
            ))}
        </section>
        <section id="visit">
          <div className="wrap space split">
            <div>
              <small>
                07 / {t("Visit us", "पता")} · {demo}
              </small>
              <h2>
                {t("Just around", "आपके")} <em>{t("the corner.", "पड़ोस में।")}</em>
              </h2>
              <h3>{p.location[l]}</h3>
              <p>
                {[p.address[l], p.hours[l], p.phone]
                  .filter(Boolean)
                  .join(" · ") ||
                  t(
                    "This is a demo location. Explore the catalogue or try a sample enquiry before planning a visit to a real pharmacy.",
                    "यह एक नमूना स्टोर है। सूची देखें या नमूना पूछताछ आज़माएँ।",
                  )}
              </p>
              <div className="actions">
                <Contact l={l} kind="phone">
                  {call}
                </Contact>
                <Contact l={l} kind="whatsapp">
                  WhatsApp
                </Contact>
                <Contact l={l} kind="map">
                  {direction}
                </Contact>
              </div>
            </div>
            <figure>
              {p.mapEmbed && !p.demo ? (
                <iframe loading="lazy" title={direction} src={p.mapEmbed} />
              ) : (
                pic(f.exterior, t("Illustrative storefront", "स्टोर का नमूना"))
              )}
            </figure>
          </div>
        </section>
        <section className="wrap space">
          <small>08 / FAQ</small>
          <h2>
            {t("Common", "अक्सर पूछे गए")} <em>{t("questions.", "सवाल।")}</em>
          </h2>
          <FAQ items={faq} />
        </section>
        <section className="dark closing">
          <div className="wrap space split">
            <div>
              <h2>
                {t("GOOD HEALTH", "अच्छी सेहत")}
                <br />
                {t("STARTS CLOSE", "की शुरुआत")}
                <br />
                {t("TO HOME.", "घर के पास।")}
              </h2>
              <div className="actions">
                <a href="#visit" className="btn">
                  {t("Contact Pharmacy", "संपर्क करें")} <ArrowUpRight />
                </a>
                <Contact l={l} kind="map">
                  {direction}
                </Contact>
              </div>
            </div>
            <figure>{pic(f.hero)}</figure>
          </div>
        </section>
      </main>
      <footer className="dark">
        <div className="wrap">
          <Brand l={l} />
          <a href="#catalogue">{t("Medicines", "दवाइयाँ")}</a>
          <a href="#visit">{t("Visit us", "पता")}</a>
          <a href={"/" + l + "/privacy"}>{t("Privacy", "गोपनीयता")}</a>
          <a href={"/" + l + "/terms"}>{t("Terms", "शर्तें")}</a>
          <small>
            © {new Date().getFullYear()} {p.name} · {t("Drug licence", "लाइसेंस")}{" "}
            {p.licence ||
              t(
                "No licence claimed for this demo",
                "डेमो में लाइसेंस का दावा नहीं है",
              )}
          </small>
        </div>
      </footer>

      <div className="dock dark">
        <Contact kind="phone" l={l}>
          {call}
        </Contact>
        <a href="#prescription">{navRx}</a>
        <Contact kind="map" l={l}>
          {direction}
        </Contact>
      </div>
    </div>
  );
}
