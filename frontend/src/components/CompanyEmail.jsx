import React from "react";
import { useLanguage } from "../LanguageContext";

export default function CompanyEmail({ job }) {
  const { t } = useLanguage();
  if (!job.company_email) return null;

  return (
    <div style={{ marginTop: "0.6rem", fontSize: "0.9rem" }}>
      <strong>{t("Company Email:")} </strong>
      <a href={`mailto:${job.company_email}`} style={{ color: "var(--primary-light)" }}>
        {job.company_email}
      </a>
    </div>
  );
}
