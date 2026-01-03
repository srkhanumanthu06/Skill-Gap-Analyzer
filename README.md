# Skill Gap Analyzer

A Flask-based web application that analyzes resumes against job descriptions to provide ATS scores, identify skill gaps, and suggest learning resources.

## Features
- 📄 **Resume Parsing**: Supports PDF and DOCX formats.
- 🎯 **ATS Scoring**: Calculates a match percentage based on keyword analysis.
- 🔍 **Skill Gap Analysis**: Identifies missing skills for specific job roles.
- 🛠 **Custom Roles**: Allows analysis against custom job descriptions.
- 📚 **Recommendations**: Provides learning resources for missing skills.

## Setup & Installation

1. **Clone the repository**
2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
3. **Run the application**:
   ```bash
   python app.py
   ```
4. **Open in browser**: Visit `http://localhost:5000`

## Project Structure
- `app.py`: Main Flask application entry point.
- `utils/`: Contains logic for parsing resumes and analyzing content.
- `data/`: Stores job role definitions.
