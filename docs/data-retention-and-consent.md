# Data retention and consent policy

## Current prototype behavior

This page describes the repository's local prototype as implemented; it is not a legal compliance statement.

- Resume upload requires an authenticated account and a consent value submitted to the API. The service stores the consent flag, extracted text, parsed JSON, filename, extracted skills, education, experience estimate, score, analysis result, owner ID, and creation time in the configured database. The uploaded file bytes are not written to a separate upload directory, so `file_reference` is empty for current uploads.
- Resumes have an optional `delete_after` date. Uploads currently leave it unset, and the application does not yet automatically expire records.
- Recommendation requests save each returned resume/job match with its score and explanation JSON. Feedback records whether that match was useful.
- If a candidate labels a recommendation as relevant or not relevant, the app stores that label and its three fit signals for the user, resume, and job. Feedback rows are removed when the resume or job is deleted through the ORM.
- There is no automatic resume expiration or retention job in the current application. A resume remains in the database until its owner deletes it through the resume delete endpoint or an operator removes it from the database.
- Resume list and detail endpoints are restricted to the owning user. Deleting an account is not exposed as a self-service API; the ORM relationship cascade removes associated resumes and saved jobs when a user is deleted through the ORM.
- The upload screen requires an affirmative checkbox before upload, and the backend rejects uploads without an affirmative consent value. The backend stores the flag, but does not yet record the notice version or consent timestamp. Authentication and upload are not themselves a substitute for durable consent records.
- Database backups, logs, hosting, and third-party infrastructure are deployment-specific and are not governed by this prototype's API behavior.

## Consent notice for deployment

Before collecting real resumes, provide a clear notice and obtain affirmative agreement before upload. Explain in plain language that the service will extract and store resume text and analysis to show results and recommendations; identify who operates the service and how to contact them; state retention and deletion timing; explain any sharing, subprocessors, or cross-border transfers; and describe available access, correction, withdrawal, and deletion options. Do not claim that data is anonymous if names, contact details, or other identifiers remain in stored text.

Suggested concise checkbox wording for a future upload flow (adapt and review for the actual deployment):

> I agree to upload my resume for text extraction, analysis, and job recommendations. I understand that the extracted resume text and analysis will be stored in my account until I delete them or the published retention period ends. I have read the privacy notice.

The checkbox should be optional until the user affirmatively selects it, and consent should be recorded with the notice version and timestamp. Do not bundle unrelated marketing or model-training consent into this choice.

## Recommended retention rule

For a real deployment, set and publish a fixed retention period, delete resume text and derived analysis when the user deletes a resume, support account deletion, and expire inactive records automatically at the end of the published period. Ensure database backups follow a documented expiry schedule too. Keep only the minimum operational data needed, restrict staff access, encrypt traffic and storage, and define an incident response and deletion verification process.

The repository currently has no automatic expiry mechanism, so an operator deploying it must implement and verify these controls before promising a time limit. Do not upload real candidate data to a public or shared deployment until its actual storage, backup, logging, access, and deletion behavior matches the notice shown to candidates.
