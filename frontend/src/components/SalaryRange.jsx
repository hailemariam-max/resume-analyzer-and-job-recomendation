import React from "react";
import { useLanguage } from "../LanguageContext";

export default function SalaryRange({ job }) {
  const { t, language } = useLanguage();
  const { salary_min: minimum, salary_max: maximum } = job;
  const formatBirr = new Intl.NumberFormat(language === "am" ? "am-ET" : "en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 0,
  });
  const range = minimum != null && maximum != null
    ? `${formatBirr.format(minimum)} – ${formatBirr.format(maximum)}`
    : minimum != null
      ? `${t("From")} ${formatBirr.format(minimum)}`
      : maximum != null
        ? `${t("Up to")} ${formatBirr.format(maximum)}`
        : t("Not specified");

  return <span className="job-pill">{t("Company salary scale (ETB/month):")} {range}</span>;
}
