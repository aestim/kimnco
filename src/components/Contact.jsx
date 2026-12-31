import { useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { toast, ToastContainer } from "react-toastify";
import { useTranslation } from "react-i18next";
import { Link, useParams, useSearchParams } from "react-router-dom";
import clsx from "clsx";
import { localize, properties } from "../data/properties";
import { useHydrated } from "../useHydrated";
import SectionHeader from "./SectionHeader";

const labelClass = "mb-2 block text-sm font-semibold text-silver-300";
const fieldClass =
  "w-full rounded-xl border border-white/15 bg-white/[0.04] px-5 py-4 text-silver-100 transition-colors placeholder:text-silver-500 focus:border-bronze-500 focus:outline-none focus:ring-2 focus:ring-bronze-500/50";

const clearError = (event) => event.currentTarget.setCustomValidity("");
const contentOf = (form) => JSON.stringify([...new FormData(form)]);

const Contact = () => {
  const { t } = useTranslation();
  const { lang } = useParams();
  const [searchParams] = useSearchParams();
  const hydrated = useHydrated();
  const formRef = useRef(null);
  const [loading, setLoading] = useState(false);

  // Links like /contact?intent=ir start the message for the visitor.
  const intent = hydrated ? searchParams.get("intent") : null;
  const projectId = hydrated ? searchParams.get("project") : null;
  const project = properties.find((p) => String(p.id) === projectId);
  const knownIntent = ["partnership", "investment", "ir"].includes(intent);
  const topic = project ? "project" : knownIntent && intent;
  const projectTitle = project && localize(project, lang).title;
  const params = { project: projectTitle };
  const title = topic ? t(`contact.${topic}Title`) : t("contact.mainTitle");
  const description = topic && topic !== "investment"
    ? t(`contact.${topic}Description`, params)
    : t("contact.description");
  const prefill = topic ? t(`contact.prefill.${topic}`, params) : "";
  const lastPrefill = useRef("");

  // Follows the language too, but never touches a message the visitor has edited.
  // The fields are uncontrolled: anything typed before the page is ready stays.
  useEffect(() => {
    const { message } = formRef.current.elements;
    if (message.value !== lastPrefill.current) return;
    message.value = prefill;
    lastPrefill.current = prefill;
  }, [prefill]);

  // EmailJS reads FormData. Keep the selected project in the outgoing message
  // even when the visitor replaces all of the suggested text.
  useEffect(() => {
    if (!project) return;
    const form = formRef.current;
    const includeProject = ({ formData }) => {
      const message = formData.get("message");
      if (!message.includes(project.ko.title) && !message.includes(project.en.title)) {
        formData.set("message", `[${projectTitle}]\n${message}`);
      }
    };
    form.addEventListener("formdata", includeProject);
    return () => form.removeEventListener("formdata", includeProject);
  }, [project, projectTitle]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Honeypot: hidden field that humans never fill in. If it has a value,
    // a bot submitted the form — silently pretend it succeeded.
    const form = formRef.current;
    if (form.elements.website.value) {
      toast.success(t("contact.successMessage"));
      return;
    }

    // Native required fields accept messages made entirely of spaces or line breaks.
    for (const field of [form.elements.name, form.elements.message]) {
      if (!field.value.trim()) {
        field.setCustomValidity(t("contact.blank"));
        field.reportValidity();
        return;
      }
    }

    setLoading(true);
    const sent = contentOf(form);

    try {
      await emailjs.sendForm(
        import.meta.env.VITE_APP_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID,
        form,
        import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY
      );

      toast.success(t("contact.successMessage"));
      // Whatever the visitor changed while it was sending has not been sent: keep it.
      if (contentOf(form) === sent) form.reset();
    } catch (error) {
      console.error("EmailJS Error:", error);
      toast.error(t("contact.errorMessage"));
    } finally {
      setLoading(false);
    }
  };

  const details = [
    { label: t("footer.fax"), value: t("footer.faxNo") },
    { label: t("contact.addressLabel"), value: t("footer.addressDetail") },
  ];

  return (
    <section id="contact" className="min-h-dvh bg-midnight-950 px-4 pb-20 pt-28 text-silver-100 sm:px-6 md:pb-28 lg:px-8">
      <div className="section-container grid gap-7 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-span-5">
          <SectionHeader as="h1" title={title} description={description} />
          <div className="mt-4 flex items-center gap-3 lg:mt-10 lg:flex-col lg:items-start lg:gap-1">
            <span className="text-sm text-silver-400">{t("footer.tel")}</span>
            <a
              href={`tel:${t("footer.telNo").replace(/[^+\d]/g, "")}`}
              className="inline-flex min-h-11 items-center text-xl font-bold text-bronze-400 transition-colors hover:text-bronze-300 lg:text-3xl"
            >
              {t("footer.telNo")}
            </a>
          </div>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="card-surface flex flex-col gap-5 p-5 sm:gap-6 sm:p-10 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          {/* Honeypot field — hidden from humans, catches spam bots */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          <div>
            <label htmlFor="name" className={labelClass}>
              {t("contact.nameLabel")}
            </label>
            <input
              type="text"
              id="name"
              name="name"
              onInput={clearError}
              autoComplete="name"
              placeholder={t("contact.namePlaceholder")}
              required
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              {t("contact.emailLabel")}
            </label>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              placeholder={t("contact.emailPlaceholder")}
              required
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="message" className={labelClass}>
              {t("contact.messageLabel")}
            </label>
            <textarea
              id="message"
              name="message"
              onInput={clearError}
              placeholder={t("contact.messagePlaceholder")}
              rows="5"
              required
              className={clsx(fieldClass, "resize-y")}
            />
          </div>

          {/* Opens in a new tab so the visitor doesn't lose what they typed */}
          <p className="break-keep text-xs leading-relaxed text-silver-400">
            {t("contact.privacyNotice")}{" "}
            <Link
              to={`/${lang}/legal#privacy`}
              target="_blank"
              className="text-silver-200 underline underline-offset-2 hover:text-white"
            >
              {t("contact.privacyNoticeLink")}
            </Link>
          </p>

          {/* Off until React handles the form. A plain HTML submit would put the
              visitor's name, email and message in the address bar. */}
          <button
            type="submit"
            disabled={loading || !hydrated}
            className={clsx(
              "button-gold w-full",
              loading && "cursor-not-allowed opacity-50"
            )}
          >
            {loading ? (
              <>
                <svg className="-ml-1 mr-3 size-5 animate-spin text-midnight-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {t("contact.sending")}
              </>
            ) : (
              t("contact.sendMessage")
            )}
          </button>
        </form>
        <dl className="space-y-6 lg:col-span-5 lg:row-start-2">
          {details.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-sm text-silver-400">{label}</dt>
              <dd className="mt-1 max-w-[26rem] text-pretty break-keep text-lg leading-relaxed">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ToastContainer position="bottom-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="dark" toastClassName="bg-midnight-700 text-silver-100 font-sans" />
    </section>
  );
};

export default Contact;
