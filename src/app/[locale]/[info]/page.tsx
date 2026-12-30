import { notFound, redirect } from "next/navigation";

export const generateStaticParams = () =>
  ["terms", "privacy", "medicines", "prescription"].map((info) => ({ info }));
export default async function Info({
  params,
}: {
  params: Promise<{ locale: string; info: string }>;
}) {
  const { locale: l, info } = await params;
  if (["medicines", "prescription"].includes(info))
    redirect("/" + l + "#" + (info === "medicines" ? "catalogue" : info));
  if (!["terms", "privacy"].includes(info)) notFound();
  const hi = l === "hi";
  return (
    <main className="wrap space">
      <a href={"/" + l}>← {hi ? "होम" : "Home"}</a>
      <h1>
        {info === "privacy"
          ? hi
            ? "गोपनीयता"
            : "Privacy"
          : hi
            ? "शर्तें"
            : "Terms"}
      </h1>
      <p>
        {info === "privacy"
          ? hi
            ? "केवल काल्पनिक विवरण दें। फ़ॉर्म की जानकारी और फ़ाइल आपके डिवाइस पर रहती हैं।"
            : "Use fictional details only. Form information and selected documents stay in browser memory and are cleared on submission or page reload. External contact services have their own privacy policies."
          : hi
            ? "यह नमूना साइट है। वास्तविक बिक्री या चिकित्सकीय सलाह उपलब्ध नहीं है।"
            : "This is a fictional pharmacy demonstration. It does not process orders, approve prescriptions, confirm stock or provide medical advice."}
      </p>
    </main>
  );
}
