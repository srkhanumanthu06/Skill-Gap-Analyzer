import json
import os

def load_roles():
    base_path = os.path.dirname(os.path.dirname(__file__))
    roles_path = os.path.join(base_path, 'data', 'roles.json')
    try:
        with open(roles_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"Error: Role file not found at {roles_path}")
        return {}
    except json.JSONDecodeError:
        print(f"Error: valid JSON not found at {roles_path}")
        return {}

ROLES = load_roles()

def calculate_ats_score(resume_text, role, custom_skills=None):
    """
    Calculates ATS score based on keyword matching with the target role.
    """
    if custom_skills:
        target_skills = set(skill.lower().strip() for skill in custom_skills)
    elif role in ROLES:
        # ROLES[role] is a dict with "skills" key
        target_skills = set(skill.lower() for skill in ROLES[role].get("skills", []))
    else:
        return 0
    
    resume_text_lower = resume_text.lower()
    
    matched_skills = 0
    for skill in target_skills:
        if skill in resume_text_lower:
            matched_skills += 1
            
    if not target_skills:
        return 0
        
    score = (matched_skills / len(target_skills)) * 100
    return round(score, 2)

def find_skill_gaps(resume_text, role, custom_skills=None):
    """
    Identifies missing skills for the target role.
    """
    if custom_skills:
        target_skills = [skill.strip() for skill in custom_skills]
    elif role in ROLES:
         # ROLES[role] is a dict with "skills" key
        target_skills = ROLES[role].get("skills", [])
    else:
        return []
    
    resume_text_lower = resume_text.lower()
    
    missing_skills = []
    for skill in target_skills:
        if skill.lower() not in resume_text_lower:
            missing_skills.append(skill)
            
    return missing_skills

def get_recommendations(missing_skills):
    """
    Provides learning resources for missing skills.
    """
    resources = []
    for skill in missing_skills:
        # Simple heuristic mapping for demo purposes. 
        # In a real app, this could be a database or API query.
        resource = {
            "skill": skill,
            "link": f"https://www.google.com/search?q=learn+{skill.replace(' ', '+')}",
            "platform": "Google Search"
        }
        
        skill_lower = skill.lower()
        if "python" in skill_lower:
            resource["link"] = "https://www.learnpython.org/"
            resource["platform"] = "LearnPython.org"
        elif "react" in skill_lower:
            resource["link"] = "https://react.dev/learn"
            resource["platform"] = "React Docs"
        elif "sql" in skill_lower:
            resource["link"] = "https://www.w3schools.com/sql/"
            resource["platform"] = "W3Schools"
        elif "machine learning" in skill_lower:
            resource["link"] = "https://www.coursera.org/learn/machine-learning"
            resource["platform"] = "Coursera"
            
        resources.append(resource)
        
    return resources
