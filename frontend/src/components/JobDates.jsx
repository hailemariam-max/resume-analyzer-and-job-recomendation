import React from "react";

const dateFormatter = new Intl.DateTimeFormat("en-ET", { dateStyle: "medium" });

function formatDate(value, dateOnly = false) {
  if (!value) return "Not specified";
  const parsed = new Date(dateOnly ? `${value}T00:00:00` : value);
  return Number.isNaN(parsed.getTime()) ? "Not specified" : dateFormatter.format(parsed);
}

export default function JobDates({ job }) {
  return <span className="job-pill">Posted: {formatDate(job.created_at)}</span>;
}
