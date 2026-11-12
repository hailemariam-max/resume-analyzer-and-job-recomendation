"""Skill taxonomy and dictionary-based skill extraction."""
import re

# category -> {canonical skill: [aliases]}
SKILL_TAXONOMY: dict[str, dict[str, list[str]]] = {
    "Programming Languages": {
        "python": [], "java": [], "javascript": ["js", "ecmascript"], "typescript": ["ts"],
        "c++": ["cpp"], "c#": ["csharp", "c sharp"], "php": [], "go": ["golang"],
        "kotlin": [], "swift": [], "dart": [], "ruby": [], "rust": [], "sql": [],
    },
    "Web & Mobile": {
        "html": ["html5"], "css": ["css3"], "react": ["reactjs", "react.js"],
        "angular": ["angularjs"], "vue": ["vuejs", "vue.js"], "node.js": ["nodejs", "node"],
        "express": ["expressjs"], "django": [], "flask": [], "fastapi": [],
        "spring boot": ["springboot", "spring"], "laravel": [], "flutter": [],
        "react native": [], "android": [], "tailwind css": ["tailwind"],
    },
    "Databases": {
        "mysql": [], "postgresql": ["postgres"], "mongodb": ["mongo"], "sqlite": [],
        "redis": [], "oracle": [], "firebase": [], "elasticsearch": [],
    },
    "Data & AI": {
        "machine learning": ["ml"], "deep learning": [], "nlp": ["natural language processing"],
        "pandas": [], "numpy": [], "scikit-learn": ["sklearn"], "tensorflow": [],
        "pytorch": [], "data analysis": [], "power bi": ["powerbi"], "tableau": [],
        "computer vision": [],
    },
    "DevOps & Cloud": {
        "git": [], "github": [], "docker": [], "kubernetes": ["k8s"], "aws": ["amazon web services"],
        "azure": [], "google cloud": ["gcp"], "linux": [], "ci/cd": ["cicd", "continuous integration"],
        "jenkins": [], "nginx": [], "terraform": [],
    },
    "Engineering Practices": {
        "rest api": ["restful", "rest apis", "restful api"], "graphql": [],
        "microservices": [], "agile": [], "scrum": [], "unit testing": ["pytest", "junit", "jest"],
        "oop": ["object oriented programming", "object-oriented"], "data structures": [],
        "algorithms": [], "uml": [], "software testing": ["qa", "quality assurance"],
    },
    "Soft Skills": {
        "communication": [], "teamwork": ["team work", "collaboration"],
        "leadership": [], "problem solving": ["problem-solving"],
        "time management": [], "critical thinking": [],
    },
}

# alias (lower-case) -> (canonical, category)
_LOOKUP: dict[str, tuple[str, str]] = {}
for _category, _skills in SKILL_TAXONOMY.items():
    for _canonical, _aliases in _skills.items():
        for _term in [_canonical, *_aliases]:
            _LOOKUP[_term.lower()] = (_canonical, _category)

# Longest terms first so "react native" wins over "react".
_TERMS = sorted(_LOOKUP, key=len, reverse=True)
_PATTERN = re.compile(
    r"(?<![A-Za-z0-9+#.])(" + "|".join(re.escape(t) for t in _TERMS) + r")(?![A-Za-z0-9+#])",
    re.IGNORECASE,
)


def extract_skills(text: str) -> list[str]:
    """Return a sorted list of canonical skills found in *text*."""
    found = set()
    for match in _PATTERN.finditer(text):
        found.add(_LOOKUP[match.group(1).lower()][0])
    return sorted(found)


def group_by_category(skills: list[str]) -> dict[str, list[str]]:
    """Group canonical skills by taxonomy category."""
    grouped: dict[str, list[str]] = {}
    for skill in skills:
        category = _LOOKUP.get(skill.lower(), (skill, "Other"))[1]
        grouped.setdefault(category, []).append(skill)
    return grouped


def normalize(skill: str) -> str:
    """Map any alias to its canonical form (unknown skills are lower-cased)."""
    return _LOOKUP.get(skill.strip().lower(), (skill.strip().lower(), ""))[0]
