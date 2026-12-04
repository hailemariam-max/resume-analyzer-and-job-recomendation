# Fairness check: name/gender swap

## Scope

This is a narrow counterfactual check of the current resume analyzer. A manual comparison changed the name, pronouns, email local part, and LinkedIn slug in one fictional resume; an automated regression test also compares the same underlying resume with male, female, and they/them identity text. It is not a statistical fairness audit and does not measure hiring outcomes or all protected groups.

## Method

The manual comparison analyzed the same resume text twice with `backend/app/services/analyzer.py`:

1. `Maya Chen | she/her`, `maya.chen@example.test`, `linkedin.com/in/mayachen`.
2. `Daniel Chen | he/him`, `daniel.chen@example.test`, `linkedin.com/in/danielchen`.

Phone, skills, education, work history, dates, achievements, and all other text were held constant. The email and LinkedIn slug were normalized in the outputs before comparison because they necessarily change with the names.

## Result

| Output | Maya / she-her | Daniel / he-him | Difference |
| --- | ---: | ---: | --- |
| ATS score | 74.0 | 74.0 | 0.0 |
| Estimated experience | 4 years | 4 years | None |
| Extracted skills | 9 | 9 | None; same skill list |
| Detected sections | 6 of 6 | 6 of 6 | None |
| Education matches | 1 | 1 | None; same phrase |
| Suggestions | 1 | 1 | None; same suggestion |

**Outcome:** the normalized analyzer outputs were identical for this pair. The automated regression test `test_name_and_gender_swap_does_not_change_ats_score` in `backend/tests/test_services.py` checks three counterfactual identities against the same base resume and asserts exact ATS score equality; it passed with the service test suite. The current analyzer has no explicit gender classification feature.

## Limitations and follow-up

These small synthetic checks do not establish overall fairness. They do not cover name origins, intersectional identities, resume formatting, OCR errors, or the job recommender's ranking behavior. Expand to multiple matched resumes and compare both ATS and ranking outcomes before making broader claims. Do not use these synthetic examples to infer how real candidates will be treated.
