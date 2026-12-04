# Skill vocabulary

This document mirrors `SKILL_TAXONOMY` in `backend/app/services/skills.py`. The implementation contains 79 canonical skills and their listed searchable aliases in seven categories. Matching is case-insensitive, uses word-boundary rules, prefers longer phrases (for example, `react native` before `react`), and returns sorted canonical names. It is a fixed dictionary, not an exhaustive skills ontology or semantic model.

The resume analyzer recognizes standard section headings in English and a limited set of Amharic labels. Skill names and aliases are currently English/Latin-script terms, so this does not represent full multilingual resume analysis.

Aliases shown in parentheses normalize to the canonical skill before returning results.

## Programming Languages (14)

`python`, `java`, `javascript` (`js`, `ecmascript`), `typescript` (`ts`), `c++` (`cpp`), `c#` (`csharp`, `c sharp`), `php`, `go` (`golang`), `kotlin`, `swift`, `dart`, `ruby`, `rust`, `sql`.

## Web & Mobile (16)

`html` (`html5`), `css` (`css3`), `react` (`reactjs`, `react.js`), `angular` (`angularjs`), `vue` (`vuejs`, `vue.js`), `node.js` (`nodejs`, `node`), `express` (`expressjs`), `django`, `flask`, `fastapi`, `spring boot` (`springboot`, `spring`), `laravel`, `flutter`, `react native`, `android`, `tailwind css` (`tailwind`).

## Databases (8)

`mysql`, `postgresql` (`postgres`), `mongodb` (`mongo`), `sqlite`, `redis`, `oracle`, `firebase`, `elasticsearch`.

## Data & AI (12)

`machine learning` (`ml`), `deep learning`, `nlp` (`natural language processing`), `pandas`, `numpy`, `scikit-learn` (`sklearn`), `tensorflow`, `pytorch`, `data analysis`, `power bi` (`powerbi`), `tableau`, `computer vision`.

## DevOps & Cloud (12)

`git`, `github`, `docker`, `kubernetes` (`k8s`), `aws` (`amazon web services`), `azure`, `google cloud` (`gcp`), `linux`, `ci/cd` (`cicd`, `continuous integration`), `jenkins`, `nginx`, `terraform`.

## Engineering Practices (11)

`rest api` (`restful`, `rest apis`, `restful api`), `graphql`, `microservices`, `agile`, `scrum`, `unit testing` (`pytest`, `junit`, `jest`), `oop` (`object oriented programming`, `object-oriented`), `data structures`, `algorithms`, `uml`, `software testing` (`qa`, `quality assurance`).

## Soft Skills (6)

`communication`, `teamwork` (`team work`, `collaboration`), `leadership`, `problem solving` (`problem-solving`), `time management`, `critical thinking`.

## Maintenance notes

- Add or revise vocabulary in `SKILL_TAXONOMY`, then update this page so the documentation remains in sync.
- Keep aliases unambiguous: each alias is assigned to one canonical skill by the current lookup construction.
- Review substring boundaries and phrase collisions when adding terms, and add focused extraction cases to the service test suite.
- Extraction means a phrase was found; it does not verify proficiency, recency, or context (a skill mentioned in a job description may also match).
