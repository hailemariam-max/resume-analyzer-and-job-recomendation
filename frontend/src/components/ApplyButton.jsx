import React from "react";

const ADMIN_EMAIL = "hailemariam488@gmail.com";

export default function ApplyButton({ job, className = "btn-primary" }) {
  const subject = encodeURIComponent(`Application: ${job.title} at ${job.company}`);
  const body = encodeURIComponent(
    `Hello,\n\nI would like to apply for the ${job.title} position at ${job.company}.\n\nPlease find my resume attached.\n\nThank you.`
  );

  return (
    <a
      className={`apply-button ${className}`}
      href={`mailto:${ADMIN_EMAIL}?subject=${subject}&body=${body}`}
      aria-label={`Apply for ${job.title} at ${job.company} by email`}
    >
      Apply
    </a>
  );
}
