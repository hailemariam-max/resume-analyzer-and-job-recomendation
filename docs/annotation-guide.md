# Annotation guide and test resumes

## Purpose and scope

Use these fictional examples to review what TalentPulse extracts and how its current rules interpret resume text. They contain no real candidate data and are not training data. An annotation is the expected, human-readable interpretation of a sample, not a claim that the parser is always correct.

## Annotation procedure

1. Preserve the original text and annotate the exact section headings and phrases that support each label.
2. Record contact fields only when an explicit email, phone number, LinkedIn URL, or GitHub URL is present.
3. Record section presence using the six supported sections: summary, experience, education, skills, projects, and certifications. A heading can be missed if its wording differs from the parser's configured keywords.
4. Record skills using canonical names from [the skill vocabulary](skill-vocabulary.md). Aliases map to canonical forms. Do not infer a skill solely from a job title.
5. Record education phrases matched by the degree rules and experience years estimated from explicit statements or date ranges. These are approximate rule outputs, not verified credentials or employment history.
6. For ATS score review, use the six weighted factors documented in the README. List the evidence for each factor and any parser discrepancy.
7. If reviewers disagree, preserve both annotations, note the reason, and resolve against the literal resume text and these rules. Do not infer demographic identity.

## Labels to capture

| Label | Expected annotation |
| --- | --- |
| Contact | Email, phone, and professional links found in text |
| Sections | Presence/absence of each supported section heading |
| Skills | Canonical skill names, with supporting text spans |
| Education | Degree-like phrase found by the configured pattern |
| Experience | Explicit years or merged date-range estimate |
| ATS | Score, factor evidence, and suggestions |
| Notes | Parsing issues, ambiguity, or expected/actual mismatch |

## Test examples

The two linked examples are entirely fictional. They are intentionally compact, so the length component of the ATS score is low; they should not be treated as representative of all resume layouts.

- [Annotated resume A: software engineer](test-resumes/annotated-resume-a.md)
- [Annotated resume B: data analyst](test-resumes/annotated-resume-b.md)

## Limitations

These are small, hand-authored examples, not a representative benchmark. They do not establish parser accuracy across languages, disability-related formats, scanned documents, career gaps, or demographic groups. Add consented, de-identified examples and independent reviewer labels before making broader performance claims.
