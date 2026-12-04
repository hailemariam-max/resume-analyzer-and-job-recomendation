import React from "react";
import { useLanguage } from "../LanguageContext";

function formatDate(value, locale, t, dateOnly = false) {
  if (!value) return t("Not specified");
  const parsed = new Date(dateOnly ? `${value}T00:00:00` : value);
  return Number.isNaN(parsed.getTime()) ? t("Not specified") : new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(parsed);
}

export default function JobDates({ job }) {
  const { t, language } = useLanguage();
  return <span className="job-pill">{t("Posted:")} {formatDate(job.created_at, language === "am" ? "am-ET" : "en-ET", t)}</span>;
}
