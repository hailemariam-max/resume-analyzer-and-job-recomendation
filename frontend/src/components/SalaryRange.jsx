import React from "react";

const formatBirr = new Intl.NumberFormat("en-ET", {
  style: "currency",
  currency: "ETB",
  maximumFractionDigits: 0,
});

export default function SalaryRange({ job }) {
  const { salary_min: minimum, salary_max: maximum } = job;
  const range = minimum != null && maximum != null
    ? `${formatBirr.format(minimum)} – ${formatBirr.format(maximum)}`
    : minimum != null
      ? `From ${formatBirr.format(minimum)}`
      : maximum != null
        ? `Up to ${formatBirr.format(maximum)}`
        : "Not specified";

  return <span className="job-pill">Company salary scale (ETB/month): {range}</span>;
}
