"""
Preloaded job templates with required skills, descriptions, and career paths.
"""

JOB_TEMPLATES = {
    "software-intern": {
        "id": "software-intern",
        "title": "Software Developer Intern",
        "company_type": "Tech / Product Companies",
        "icon": "💻",
        "description": (
            "We are looking for a Software Developer Intern to join our engineering team. "
            "You will work on real-world projects, write clean code, and contribute to our "
            "product roadmap. Experience with Python, JavaScript, and web development is preferred."
        ),
        "required_skills": [
            "Python", "JavaScript", "SQL", "Git", "React", "HTML", "CSS",
            "REST API", "Data Structures", "Algorithms", "OOP"
        ],
        "recommended_role": "Junior Software Developer",
        "next_role": "Software Engineer",
        "avg_salary": "₹4–8 LPA (Entry)",
    },
    "data-analyst-intern": {
        "id": "data-analyst-intern",
        "title": "Data Analyst Intern",
        "company_type": "Analytics / BFSI / Consulting",
        "icon": "📊",
        "description": (
            "Join our data team as a Data Analyst Intern. You will clean, analyze, and visualize "
            "data to drive business decisions. Proficiency in SQL, Python, and Excel is required. "
            "Experience with Tableau or Power BI is a plus."
        ),
        "required_skills": [
            "Python", "SQL", "Excel", "Power BI", "Tableau", "Statistics",
            "Pandas", "NumPy", "Matplotlib", "Data Visualization", "Data Analysis"
        ],
        "recommended_role": "Junior Data Analyst",
        "next_role": "Senior Data Analyst / BI Developer",
        "avg_salary": "₹3–6 LPA (Entry)",
    },
    "frontend-developer": {
        "id": "frontend-developer",
        "title": "Frontend Developer",
        "company_type": "Product / SaaS / Startups",
        "icon": "🎨",
        "description": (
            "We need a Frontend Developer to build beautiful, performant user interfaces. "
            "Strong command of React, TypeScript, and modern CSS is required. You will "
            "collaborate with designers and backend engineers to ship world-class products."
        ),
        "required_skills": [
            "React", "JavaScript", "TypeScript", "HTML5", "CSS3", "SASS",
            "Redux", "REST API", "Git", "Webpack", "Responsive Design", "Tailwind CSS"
        ],
        "recommended_role": "Junior Frontend Developer",
        "next_role": "Senior Frontend / Full Stack Developer",
        "avg_salary": "₹4–9 LPA (Entry)",
    },
    "backend-developer": {
        "id": "backend-developer",
        "title": "Backend Developer",
        "company_type": "Enterprise / Cloud-native",
        "icon": "⚙️",
        "description": (
            "Build scalable, secure backend systems and APIs. You will design databases, "
            "write REST/GraphQL APIs, and work with cloud infrastructure. Experience with "
            "Node.js or Python backend frameworks and SQL databases is required."
        ),
        "required_skills": [
            "Node.js", "Python", "SQL", "PostgreSQL", "REST API", "GraphQL",
            "Docker", "Git", "Linux", "Authentication", "OOP", "Microservices"
        ],
        "recommended_role": "Junior Backend Developer",
        "next_role": "Backend Engineer / Solutions Architect",
        "avg_salary": "₹5–10 LPA (Entry)",
    },
    "ml-engineer-intern": {
        "id": "ml-engineer-intern",
        "title": "ML Engineer Intern",
        "company_type": "AI Startups / Research Labs",
        "icon": "🤖",
        "description": (
            "Work with our ML team to build, train, and deploy machine learning models. "
            "You will preprocess data, run experiments, and optimize model performance. "
            "Proficiency in Python, scikit-learn, and TensorFlow or PyTorch is essential."
        ),
        "required_skills": [
            "Python", "Machine Learning", "TensorFlow", "scikit-learn", "Pandas",
            "NumPy", "SQL", "Git", "Statistics", "Deep Learning", "Data Preprocessing", "NLP"
        ],
        "recommended_role": "Junior ML Engineer",
        "next_role": "ML Engineer / AI Researcher",
        "avg_salary": "₹5–12 LPA (Entry)",
    },
    "devops-intern": {
        "id": "devops-intern",
        "title": "DevOps Intern",
        "company_type": "Cloud / Infrastructure Companies",
        "icon": "🔧",
        "description": (
            "Join our DevOps team to automate deployments, manage infrastructure, and ensure "
            "system reliability. You will work with Docker, Kubernetes, CI/CD pipelines, and "
            "cloud platforms. Linux expertise and scripting skills are required."
        ),
        "required_skills": [
            "Docker", "Kubernetes", "Linux", "CI/CD", "Git", "Shell", "Bash",
            "Jenkins", "AWS", "Terraform", "Python", "Monitoring", "Networking"
        ],
        "recommended_role": "Junior DevOps Engineer",
        "next_role": "DevOps Engineer / Cloud Architect",
        "avg_salary": "₹4–9 LPA (Entry)",
    },
    "fullstack-developer": {
        "id": "fullstack-developer",
        "title": "Full Stack Developer",
        "company_type": "Startups / Product Companies",
        "icon": "🚀",
        "description": (
            "We are looking for a Full Stack Developer to own features end-to-end. "
            "You will build React frontends, Node.js/Python backends, and manage databases. "
            "Experience with REST APIs, SQL, Docker, and Git is required."
        ),
        "required_skills": [
            "React", "JavaScript", "Node.js", "Python", "SQL", "MongoDB",
            "REST API", "HTML5", "CSS3", "Git", "Docker", "TypeScript", "Redux"
        ],
        "recommended_role": "Junior Full Stack Developer",
        "next_role": "Senior Full Stack Developer",
        "avg_salary": "₹5–12 LPA (Entry)",
    },
    "cybersecurity-intern": {
        "id": "cybersecurity-intern",
        "title": "Cybersecurity Intern",
        "company_type": "Security Firms / Banks / IT Companies",
        "icon": "🔐",
        "description": (
            "Learn and contribute to our security team by assessing vulnerabilities, monitoring "
            "threats, and implementing security controls. Knowledge of networking, Linux, and "
            "basic penetration testing is required."
        ),
        "required_skills": [
            "Linux", "Networking", "Python", "Ethical Hacking", "OWASP",
            "Penetration Testing", "Cybersecurity", "SQL", "Git", "Encryption",
            "Authentication", "Firewalls"
        ],
        "recommended_role": "Junior Security Analyst",
        "next_role": "Security Engineer / Penetration Tester",
        "avg_salary": "₹4–8 LPA (Entry)",
    },
}
