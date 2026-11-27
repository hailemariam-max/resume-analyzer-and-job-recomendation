import React from "react";

export default function ApplyButton({ job, className = "btn-primary" }) {
  const recipient = job.company_email;
  if (!recipient) {
    return (
      <span
        className="apply-button btn-secondary"
        aria-disabled="true"
        title="The company has not provided an application email."
      >
        Email unavailable
      </span>
    );
  }

  const subject = encodeURIComponent(`Application: ${job.title} at ${job.company}`);
  const body = encodeURIComponent(
    `Hello,\n\nI would like to apply for the ${job.title} position at ${job.company}.\n\nPlease find my resume attached.\n\nThank you.`
  );

  return (
    <a
      className={`apply-button ${className}`}
      href={`mailto:${recipient}?subject=${subject}&body=${body}`}
      aria-label={`Apply for ${job.title} at ${job.company} by email to ${recipient}`}
    >
      Apply
    </a>
  );
}
