"""Seed the database with an admin user and sample jobs: python seed_jobs.py"""
from app.database import Base, SessionLocal, engine
from app.models import Job, User
from app.security import hash_password

JOBS = [
    (
        "Junior Python Backend Developer",
        "TechNova",
        "Addis Ababa",
        "Full-time",
        0,
        "Build and maintain REST APIs with FastAPI and PostgreSQL. Write unit tests and work with Docker and Git in an agile team.",
        ["python", "fastapi", "postgresql", "rest api", "git", "docker"],
    ),
    (
        "Frontend React Developer",
        "PixelWorks",
        "Remote",
        "Full-time",
        2,
        "Develop responsive single-page applications using React, JavaScript and CSS. Collaborate with designers and consume REST APIs.",
        ["react", "javascript", "html", "css", "rest api", "git"],
    ),
    (
        "Data Analyst",
        "InsightHub",
        "Nairobi",
        "Full-time",
        1,
        "Analyze business data with SQL, pandas and Power BI. Present insights to stakeholders and build dashboards.",
        ["sql", "pandas", "power bi", "data analysis", "communication"],
    ),
    (
        "Machine Learning Engineer",
        "DeepLogic",
        "Remote",
        "Full-time",
        3,
        "Design, train and deploy machine learning and NLP models using Python, scikit-learn and TensorFlow. Deploy with Docker on AWS.",
        ["python", "machine learning", "nlp", "scikit-learn", "tensorflow", "docker", "aws"],
    ),
    (
        "Android Developer",
        "MobiSoft",
        "Addis Ababa",
        "Full-time",
        1,
        "Develop native Android applications in Kotlin and Java, integrate REST APIs and publish to Google Play.",
        ["kotlin", "java", "android", "rest api", "git"],
    ),
    (
        "Full-Stack Developer (Node.js)",
        "CloudBridge",
        "Remote",
        "Contract",
        2,
        "Create full-stack web applications with Node.js, Express, React and MongoDB. Practice CI/CD and write unit tests.",
        ["node.js", "express", "react", "mongodb", "javascript", "ci/cd"],
    ),
    (
        "DevOps Engineer",
        "InfraCore",
        "Remote",
        "Full-time",
        3,
        "Automate infrastructure with Docker, Kubernetes, Terraform and Jenkins on AWS. Maintain Linux servers and CI/CD pipelines.",
        ["docker", "kubernetes", "terraform", "jenkins", "aws", "linux", "ci/cd"],
    ),
    (
        "Software Test Engineer",
        "QualityFirst",
        "Addis Ababa",
        "Full-time",
        1,
        "Design test plans, write automated tests and perform software testing for web applications in a scrum team.",
        ["software testing", "unit testing", "python", "agile", "scrum"],
    ),
]


def main():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        admin = db.query(User).filter_by(email="admin@example.com").first()
        if not admin:
            db.add(
                User(
                    full_name="System Admin",
                    email="admin@example.com",
                    password_hash=hash_password("Admin12345"),
                    role="admin",
                )
            )
            print("Admin user created (admin@example.com / Admin12345).")
        else:
            print("Admin user already exists.")

        added_count = 0
        for title, company, loc, jtype, exp, desc, skills in JOBS:
            exists = db.query(Job).filter_by(title=title, company=company).first()
            if not exists:
                db.add(
                    Job(
                        title=title,
                        company=company,
                        location=loc,
                        job_type=jtype,
                        min_experience=exp,
                        description=desc,
                        required_skills=skills,
                    )
                )
                added_count += 1
        db.commit()
        total_jobs = db.query(Job).count()
        print(f"Added {added_count} new jobs. Total jobs in database: {total_jobs}.")
    finally:
        db.close()
    print("Seed complete.")


if __name__ == "__main__":
    main()
