# Annotated test resume B: data analyst

> Synthetic example for testing only. No real person or contact information is represented.

## Resume text

```text
Jordan Okafor
jordan.okafor@example.test | +1 555 222 3344 | github.com/jokafor

PROFILE
Data analyst with 3 years of experience turning operational data into reports.

WORK HISTORY
Analyst, Sample Cooperative, 2022-2025
Analyzed sales data with Python, pandas, SQL, and Tableau.
Built a Power BI dashboard for 500 users and reduced report preparation by 30%.
Automated weekly data checks and improved data quality across 12 teams.

ACADEMIC QUALIFICATION
Bachelor of Science in Statistics, Sample College, 2021

TECHNICAL SKILLS
Python, pandas, SQL, Tableau, Power BI, Excel

PROJECTS
Created a demand forecast prototype and presented results to department leads.

TRAINING
Data analysis course
```

## Expected annotations

- **Contact:** `jordan.okafor@example.test`; `+1 555 222 3344`; `github.com/jokafor`.
- **Sections:** summary (via `PROFILE`), experience (via `WORK HISTORY`), education (via `ACADEMIC QUALIFICATION`), skills (via `TECHNICAL SKILLS`), projects, certifications (via `TRAINING`) all present.
- **Canonical skills:** `data analysis`, `github`, `pandas`, `power bi`, `python`, `sql`, `tableau`. The `github` match comes from the GitHub contact URL, not the skills section.
- **Education phrase:** `Bachelor of Science in Statistics, Sample College, 2021`.
- **Experience:** 3 years (explicit statement; the 2022–2025 date range also spans three years).
- **ATS reference output:** 67.7 points, 98 words; three suggestions about skill count, resume length, and quantified achievements. This value is from the current analyzer implementation.
- **Known limitation:** `Excel` is not in the current skill vocabulary and should not be expected in extracted skills. Alternative section heading detection is checked through configured synonyms.
