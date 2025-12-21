from flask import Flask, render_template, request, jsonify
import os
from utils.resume_parser import parse_resume
from utils.analyzer import calculate_ats_score, find_skill_gaps, get_recommendations, ROLES

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max limit
app.config['UPLOAD_FOLDER'] = 'uploads'

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/roles', methods=['GET'])
def get_roles():
    return jsonify(list(ROLES.keys()))

@app.route('/analyze', methods=['POST'])
def analyze_resume():
    if 'resume' not in request.files:
        return jsonify({'error': 'No resume file uploaded'}), 400
    
    file = request.files['resume']
    role = request.form.get('role')
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
        
    if file and role:
        filename = file.filename
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        try:
            # 1. Parse Resume
            resume_text = parse_resume(filepath)
            if not resume_text:
                return jsonify({'error': 'Could not extract text from resume'}), 400
                
            # 2. Analyze
            custom_skills = None
            if role == 'Custom Role':
                custom_skills_str = request.form.get('custom_skills')
                if custom_skills_str:
                    custom_skills = [s.strip() for s in custom_skills_str.split(',') if s.strip()]
            
            ats_score = calculate_ats_score(resume_text, role, custom_skills)
            missing_skills = find_skill_gaps(resume_text, role, custom_skills)
            recommendations = get_recommendations(missing_skills)
            
            # Clean up file
            os.remove(filepath)
            
            return jsonify({
                'score': ats_score,
                'missing_skills': missing_skills,
                'recommendations': recommendations
            })
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    return jsonify({'error': 'Invalid request'}), 400

if __name__ == '__main__':
    app.run(debug=True)
