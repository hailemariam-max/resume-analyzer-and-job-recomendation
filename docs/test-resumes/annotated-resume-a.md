# Annotated test resume A: software engineer

> Synthetic example for testing only. No real person or contact information is represented.

## Resume text

```text
Maya Chen | she/her
maya.chen@example.test | +1 555 123 4567 | linkedin.com/in/mayachen

SUMMARY
Software engineer with 4 years of experience building web applications.

EXPERIENCE
Software Engineer, Example Labs, 2021-2025
Developed Python and Django services with PostgreSQL and React.
Implemented REST APIs and Docker deployment; optimized request handling by 35%.

EDUCATION
Bachelor of Science in Computer Science, Example University, 2020

SKILLS
Python, Django, PostgreSQL, React, Docker, Git, REST API, SQL

PROJECTS
Built an internal dashboard serving 2,000 users and reduced reporting time by 40%.

CERTIFICATIONS
AWS training course
```

## Expected annotations

- **Contact:** `maya.chen@example.test`; `+1 555 123 4567`; `linkedin.com/in/mayachen`.
- **Sections:** summary, experience, education, skills, projects, certifications all present.
- **Canonical skills:** `aws`, `django`, `docker`, `git`, `postgresql`, `python`, `react`, `rest api`, `sql`.
- **Education phrase:** `Bachelor of Science in Computer Science, Example University, 2020`.
- **Experience:** 4 years (explicit statement; the 2021–2025 date range also spans four years).
- **ATS reference output:** 74.0 points, 87 words; one suggestion about the resume being shorter than the recommended range. This value is from the current analyzer implementation.
- **Caution:** contact details use reserved `.test` example data. Pronouns are included only to enable a swap check; the analyzer does not classify gender.
