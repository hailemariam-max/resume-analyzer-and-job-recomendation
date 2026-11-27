import React from "react";

export default function CompanyEmail({ job }) {
  if (!job.company_email) return null;

  return (
    <div style={{ marginTop: "0.6rem", fontSize: "0.9rem" }}>
      <strong>Company Email: </strong>
      <a href={`mailto:${job.company_email}`} style={{ color: "var(--primary-light)" }}>
        {job.company_email}
      </a>
    </div>
  );
}
