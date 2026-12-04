import React from "react";
import { useLanguage } from "../LanguageContext";

export default function ApplyButton({ job, className = "btn-primary" }) {
  const { t, language } = useLanguage();
  const recipient = job.company_email;
  if (!recipient) {
    return (
      <span
        className="apply-button btn-secondary"
        aria-disabled="true"
        title={t("The company has not provided an application email.")}
      >
        {t("Email unavailable")}
      </span>
    );
  }

  const subject = encodeURIComponent(language === "am" ? `${job.title} ስራ ማመልከቻ - ${job.company}` : `Application: ${job.title} at ${job.company}`);
  const body = encodeURIComponent(
    language === "am"
      ? `ሰላም፣\n\nበ${job.company} የ${job.title} የስራ ቦታ ላይ ለማመልከት እፈልጋለሁ።\n\nእባክዎ የተያያዘውን ሲቪዬን ይመልከቱ።\n\nእናመሰግናለን።`
      : `Hello,\n\nI would like to apply for the ${job.title} position at ${job.company}.\n\nPlease find my resume attached.\n\nThank you.`
  );

  return (
    <a
      className={`apply-button ${className}`}
      href={`mailto:${recipient}?subject=${subject}&body=${body}`}
      aria-label={`${t("Apply")} ${job.title} ${t("at")} ${job.company} ${t("by email to")} ${recipient}`}
    >
      {t("Apply")}
    </a>
  );
}
