"""Build a balanced, reproducible demo NLP dataset with 1,200 labeled rows."""
import csv
from pathlib import Path


OUT = Path(__file__).resolve().parent / "data" / "job_nlp_dataset.csv"

# Each class has domain-specific vocabulary so the category is learnable from
# the text, rather than from an arbitrary row number or title-only shortcut.
PROFILES = {
    "backend": {
        "titles": ["Python Backend Developer", "API Engineer", "Backend Software Engineer", "Platform Developer", "Web Services Engineer", "Server-side Engineer", "Backend Application Developer", "Cloud API Developer"],
        "tools": ["Python and FastAPI", "Java and Spring Boot", "Django and PostgreSQL", "Node.js and Express", "Go and PostgreSQL", "REST APIs and Redis", "microservices and Docker", "SQL databases and authentication"],
        "tasks": ["design REST endpoints", "build reliable server-side services", "optimize database queries", "implement authentication and authorization", "maintain API integrations", "write unit and integration tests", "improve service performance", "review backend architecture"],
        "contexts": ["for a customer-facing web platform", "for secure business applications", "in a cloud-hosted product", "for high-traffic services", "in a collaborative agile team", "for internal enterprise tools", "across distributed services", "for mobile and web clients"],
    },
    "frontend": {
        "titles": ["React Frontend Developer", "UI Engineer", "Frontend Web Developer", "Web Interface Engineer", "JavaScript Developer", "Frontend Application Developer", "User Experience Developer", "Client-side Software Engineer"],
        "tools": ["React and TypeScript", "Vue and JavaScript", "HTML, CSS, and modern JavaScript", "Angular and RxJS", "React and accessible CSS", "responsive web components", "browser APIs and CSS", "React Native and TypeScript"],
        "tasks": ["build responsive user interfaces", "create reusable interface components", "improve accessibility and usability", "connect screens to REST APIs", "optimize browser performance", "implement interactive product flows", "maintain design-system components", "test layouts across devices"],
        "contexts": ["for a customer-facing web product", "for accessible business applications", "across desktop and mobile browsers", "in a product design team", "for data-rich dashboards", "for an online marketplace", "in a modern single-page application", "for a global user base"],
    },
    "data": {
        "titles": ["Data Analyst", "Business Intelligence Analyst", "Reporting Analyst", "Data Specialist", "Analytics Consultant", "Product Data Analyst", "Business Data Analyst", "Data Visualization Analyst"],
        "tools": ["SQL and Power BI", "Python, pandas, and SQL", "Tableau and data modeling", "Excel and business dashboards", "SQL warehouses and reporting tools", "Python and statistical analysis", "Looker and dimensional models", "pandas and data visualization"],
        "tasks": ["analyze business datasets", "build stakeholder dashboards", "clean and validate source data", "identify trends and anomalies", "define metrics and reports", "translate questions into analysis", "prepare recurring performance reports", "present findings to decision makers"],
        "contexts": ["for business planning", "for product performance reviews", "across sales and operations data", "for executive reporting", "in a cross-functional analytics team", "for customer behavior research", "to support evidence-based decisions", "for financial and operational insights"],
    },
    "ml": {
        "titles": ["Machine Learning Engineer", "NLP Engineer", "AI Developer", "Data Scientist", "Computer Vision Engineer", "Applied ML Scientist", "AI Research Engineer", "Predictive Modeling Engineer"],
        "tools": ["Python and scikit-learn", "PyTorch and deep learning", "TensorFlow and model serving", "NLP and text classification", "transformers and language models", "computer vision and image models", "pandas and feature engineering", "ML pipelines and model evaluation"],
        "tasks": ["train predictive machine learning models", "evaluate model quality on held-out data", "prepare features for supervised learning", "build natural language processing pipelines", "deploy inference services", "run controlled model experiments", "monitor model drift and performance", "tune algorithms for reliable predictions"],
        "contexts": ["for production AI applications", "for text and document understanding", "using reproducible experiments", "for image recognition products", "on carefully prepared datasets", "in a research and engineering team", "for decision support systems", "with measurable evaluation criteria"],
    },
    "devops": {
        "titles": ["DevOps Engineer", "Cloud Platform Engineer", "Site Reliability Engineer", "Infrastructure Engineer", "Build and Release Engineer", "Cloud Operations Engineer", "Platform Reliability Engineer", "Infrastructure Automation Engineer"],
        "tools": ["Docker and Kubernetes", "AWS and Terraform", "Linux and Jenkins", "CI/CD and cloud monitoring", "Azure and infrastructure as code", "Prometheus and Grafana", "containers and deployment pipelines", "cloud networking and automation"],
        "tasks": ["automate cloud infrastructure", "maintain CI/CD deployment pipelines", "improve service reliability and uptime", "monitor production systems", "manage container orchestration", "respond to infrastructure incidents", "secure and scale cloud resources", "standardize build and release workflows"],
        "contexts": ["for production cloud services", "across development and operations teams", "for reliable software releases", "in a multi-cloud environment", "for scalable application platforms", "with infrastructure as code", "for 24/7 service operations", "in a security-conscious organization"],
    },
    "testing": {
        "titles": ["Software QA Engineer", "Test Automation Engineer", "Quality Assurance Analyst", "Software Tester", "QA Automation Developer", "Quality Engineer", "Application Test Engineer", "Software Validation Engineer"],
        "tools": ["Python and pytest", "Selenium and browser automation", "Jest and JavaScript", "API testing tools", "JUnit and Java", "Cypress and end-to-end tests", "test frameworks and CI pipelines", "manual and automated test suites"],
        "tasks": ["write automated software tests", "design functional test plans", "validate application behavior", "find and document software defects", "perform regression and integration testing", "build reusable test frameworks", "verify fixes across releases", "improve test coverage and reliability"],
        "contexts": ["for web applications and APIs", "in an agile product team", "before every production release", "across multiple browsers", "for enterprise software quality", "in continuous integration pipelines", "for mobile and desktop products", "with clear defect documentation"],
    },
}


def build_rows(per_category: int = 200) -> list[dict[str, str]]:
    rows = []
    for category, profile in PROFILES.items():
        titles, tools, tasks, contexts = (profile[key] for key in ("titles", "tools", "tasks", "contexts"))
        for index in range(per_category):
            title = titles[index % len(titles)]
            tool = tools[(index // len(titles)) % len(tools)]
            task = tasks[(index // (len(titles) * len(tools))) % len(tasks)]
            context = contexts[(index // (len(titles) * len(tools) * len(tasks))) % len(contexts)]
            description = (
                f"The {title} will use {tool} to {task} {context}. "
                f"The role collaborates with teammates, documents decisions, and delivers measurable improvements."
            )
            rows.append({"job_title": title, "job_category": category, "description": description})
    # Ensure every generated row is unique; uniqueness supports inspection and
    # prevents accidental exact duplicates from inflating the training count.
    unique = {(row["job_title"], row["job_category"], row["description"]): row for row in rows}
    if len(unique) != len(rows):
        raise ValueError("Generated duplicate dataset rows; adjust the combinations.")
    return rows


def main() -> None:
    rows = build_rows()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", encoding="utf-8", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=["job_title", "job_category", "description"])
        writer.writeheader()
        writer.writerows(rows)
    print(f"Wrote {len(rows)} unique labeled rows to {OUT}")


if __name__ == "__main__":
    main()
