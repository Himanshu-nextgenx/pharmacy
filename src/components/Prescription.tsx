"use client";
import { useState, useEffect, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef } from "react";
import { MagneticButton } from "./Interactions";
import { CircleCheck, Upload, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { pharmacy, type Locale } from "@/config/pharmacy";
const subscribe = () => () => {};
export default function Prescription({ l }: { l: Locale }) {
  const t = (a: string, b: string) => (l === "en" ? a : b);
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const schema = z.object({
    name: z.string().trim().min(2, t("Enter your name", "नाम लिखें")),
    phone: z
      .string()
      .regex(
        /^(?:\+91[ -]?)?[6-9]\d{9}$/,
        t("Enter a valid Indian mobile number", "सही मोबाइल नंबर लिखें"),
      ),
    message: z.string().max(500),
    file: z.custom<FileList>(
      (v) =>
        v instanceof FileList &&
        !!v[0] &&
        ["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(
          v[0].type,
        ) &&
        v[0].size > 0 &&
        v[0].size <= 5242880,
      t("Choose a PDF or image up to 5 MB", "5 MB तक की फ़ाइल चुनें"),
    ),
  });
  const {
    register,
    handleSubmit,
    reset,
    resetField,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    mode: "onChange",
    resolver: zodResolver(schema),
  });
  const field = register("file");
  const reader = useRef<FileReader | null>(null);
  const [progress, report] = useState<number | null>(null);
  const [failed, fail] = useState(false);
  useEffect(() => () => reader.current?.abort(), []);
  function preview(f?: File) {
    reader.current?.abort();
    url("");
    pick(undefined);
    fail(false);
    report(null);
    if (!f) return;
    const task = new FileReader();
    reader.current = task;
    report(0);
    task.onprogress = (e) => {
      if (e.lengthComputable) report(e.loaded / e.total);
    };
    task.onerror = () => {
      report(null);
      fail(true);
    };
    task.onload = () => {
      report(null);
      if (!(task.result instanceof ArrayBuffer)) {
        fail(true);
        return;
      }
      url(URL.createObjectURL(new Blob([task.result], { type: f.type })));
      pick(f);
    };
    task.readAsArrayBuffer(f);
  }
  const [drag, dragging] = useState(false);
  const [done, finish] = useState(false),
    [file, pick] = useState<File>(),
    [src, url] = useState("");
  useEffect(
    () => () => {
      if (src) URL.revokeObjectURL(src);
    },
    [src],
  );
  return (
    <section id="prescription" className="dark">
      <div className="wrap space split">
        <div>
          <small>03 / {t("Prescription enquiry", "पर्चे की पूछताछ")}</small>
          <h2>
            {t("Your prescription.", "आपका पर्चा।")}{" "}
            <em>{t("Simplified.", "आसान प्रक्रिया।")}</em>
          </h2>
          <p>
            {t(
              "Try a sample enquiry. A pharmacist must review a real prescription before medicines can be supplied.",
              "नमूना पूछताछ आज़माएँ। दवा देने से पहले फार्मासिस्ट असली पर्चा जाँचेंगे।",
            )}
          </p>
          <p>
            {t(
              "Demo only. Use fictional details and a sample file. Nothing is sent or saved permanently.",
              "केवल डेमो। काल्पनिक जानकारी और नमूना फ़ाइल दें। कुछ भी भेजा या स्थायी रूप से सहेजा नहीं जाएगा।",
            )}
          </p>
        </div>
        <div className="device">
          <div className="paper" aria-hidden>
            ℞ <small>{t("Sample", "नमूना")}</small>
            <hr />
            <hr />
            <hr />
          </div>
          <form
            inert={!ready}
            noValidate
            onSubmit={handleSubmit(() => {
              if (failed || !file || progress !== null) return;
              finish(true);
              reset();
              pick(undefined);
              url("");
            })}
          >
            {done ? (
              <div className="success" role="status">
                <CircleCheck size={50} />
                <h3>{t("Demo complete", "डेमो पूरा हुआ")}</h3>
                <p>
                  {t(
                    "Your sample passed validation. No enquiry was sent or approved.",
                    "नमूना सही है। कोई अनुरोध भेजा या मंज़ूर नहीं हुआ।",
                  )}
                </p>
                <button
                  type="button"
                  className="btn"
                  onClick={() => finish(false)}
                >
                  {t("Try again", "फिर से")}
                </button>
              </div>
            ) : (
              <>
                <label>
                  {t("Name", "नाम")}
                  <input
                    {...register("name")}
                    placeholder={t("Rahul Sharma", "राहुल शर्मा")}
                    autoComplete="off"
                  />
                  {errors.name?.message}
                </label>
                <label>
                  {t("Mobile number", "मोबाइल नंबर")}
                  <input
                    type="tel"
                    {...register("phone")}
                    placeholder={pharmacy.phone}
                    autoComplete="off"
                  />
                  {errors.phone?.message}
                </label>
                <label
                  className="drop"
                  data-over={drag}
                  onDragOver={() => dragging(true)}
                  onDragLeave={() => dragging(false)}
                  onDrop={() => dragging(false)}
                >
                  <Upload />
                  {file?.name ||
                    t("Choose or drop a sample file", "नमूना फ़ाइल चुनें")}
                  <span>PDF, PNG, JPG, WebP · 5 MB</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpeg,.jpg,.webp"
                    {...field}
                    onChange={(e) => {
                      const files = e.target.files;
                      preview(
                        schema.shape.file.safeParse(files).success
                          ? files?.[0]
                          : undefined,
                      );
                      void field.onChange(e);
                    }}
                  />
                </label>
                {progress !== null && (
                  <label>
                    {t("Reading file locally", "डिवाइस पर फ़ाइल पढ़ रहे हैं")}{" "}
                    <progress max={1} value={progress} />
                  </label>
                )}
                {failed && (
                  <p role="alert">
                    {t(
                      "Cannot read file. Choose another sample.",
                      "फ़ाइल नहीं पढ़ी जा सकी। दूसरा नमूना चुनें।",
                    )}
                  </p>
                )}
                {file && (
                  <div className="fileState">
                    <p role="status">
                      {t("Ready on device", "डिवाइस पर तैयार")} ·{" "}
                      {Math.ceil(file.size / 1024)} KB
                    </p>
                    {src &&
                      (file.type === "application/pdf" ? (
                        <a href={src} target="_blank" rel="noopener noreferrer">
                          {t("Preview PDF", "PDF देखें")} ↗
                        </a>
                      ) : (
                        <Image
                          alt={t("Preview", "नमूना")}
                          src={src}
                          width={120}
                          height={100}
                          unoptimized
                        />
                      ))}{" "}
                    <button
                      type="button"
                      onClick={() => {
                        resetField("file");
                        pick(undefined);
                        url("");
                      }}
                    >
                      {t("Remove", "हटाएँ")} ×
                    </button>
                  </div>
                )}
                <span role="alert">{errors.file?.message}</span>
                <label>
                  {t("Message (optional)", "संदेश (वैकल्पिक)")}
                  <textarea
                    rows={2}
                    maxLength={500}
                    placeholder={t(
                      "Can I pick up these medicines today?",
                      "क्या मैं आज ये दवाइयाँ ले सकता हूँ?",
                    )}
                    {...register("message")}
                  />
                </label>
                <MagneticButton
                  disabled={!ready || progress !== null || failed}
                  className="btn"
                >
                  {t("Try demo enquiry", "डेमो आज़माएँ")}
                  <ArrowUpRight />
                </MagneticButton>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
