from pdfminer.high_level import extract_text
import docx
import os

def parse_resume(file_path):
    """
    Extracts text from a resume file (PDF or DOCX).
    """
    ext = os.path.splitext(file_path)[1].lower()
    
    if ext == '.pdf':
        try:
            text = extract_text(file_path)
            return text
        except Exception as e:
            print(f"Error parsing PDF: {e}")
            return ""
    elif ext == '.docx':
        try:
            doc = docx.Document(file_path)
            full_text = []
            for para in doc.paragraphs:
                full_text.append(para.text)
            return '\n'.join(full_text)
        except Exception as e:
            print(f"Error parsing DOCX: {e}")
            return ""
    else:
        return ""
