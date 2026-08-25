import os
import re
import tempfile
from typing import List

import pdfplumber
from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_file, send_from_directory
from flask_cors import CORS

from services.ai_service import AIService
from services.pdf_service import PDFService

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

FRONTEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
CORS(app, resources={r"/api/*": {"origins": "*"}})

ai_service = AIService()
pdf_service = PDFService()


@app.get("/")
def frontend_index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/api/health")
def health_check():
    return jsonify({"status": "ok", "service": "joel-cv-backend"})


@app.post("/api/enhance-bullet")
def enhance_bullet():
    payload = request.get_json(silent=True) or {}
    raw_input = payload.get("bullet") or payload.get("bullets")

    if raw_input is None:
        return jsonify({"error": "No bullet point data provided."}), 400

    if isinstance(raw_input, str):
        bullets = [raw_input]
    elif isinstance(raw_input, list):
        bullets = raw_input
    else:
        return jsonify({"error": "Bullet input must be a string or list of strings."}), 400

    enhanced = ai_service.enhance_bullets(bullets)
    return jsonify({"enhanced_bullets": enhanced})


@app.post("/api/analyze-resume")
def analyze_resume():
    if "resume" not in request.files:
        return jsonify({"error": "Resume PDF is required."}), 400

    resume_file = request.files["resume"]
    job_description = request.form.get("job_description", "")

    if not resume_file or resume_file.filename == "":
        return jsonify({"error": "Please upload a valid PDF resume."}), 400

    try:
        text = extract_pdf_text(resume_file)
    except Exception as exc:
        return jsonify({"error": f"Failed to read uploaded PDF: {exc}"}), 400

    if not text.strip():
        return jsonify({"error": "No readable text found in the uploaded PDF."}), 400

    keywords = extract_keywords(job_description)
    resume_keywords = extract_keywords(text)
    matched_keywords = sorted(set(keyword for keyword in keywords if keyword in resume_keywords), key=lambda x: keywords.index(x))
    missing_keywords = [keyword for keyword in keywords if keyword not in resume_keywords]

    ats_score = 0
    if keywords:
        ats_score = int(round((len(matched_keywords) / len(keywords)) * 100))
    ats_score = max(0, min(100, ats_score))

    strengths = build_strengths(matched_keywords, text)
    improvements = build_improvements(missing_keywords)

    return jsonify(
        {
            "ats_score": ats_score,
            "matched_keywords": matched_keywords,
            "missing_keywords": missing_keywords,
            "strengths": strengths,
            "improvements": improvements,
        }
    )


@app.post("/api/generate-pdf")
def generate_pdf():
    payload = request.get_json(silent=True) or {}
    if not payload:
        return jsonify({"error": "No resume JSON data provided."}), 400

    pdf_buffer = pdf_service.generate_resume_pdf(payload)
    pdf_buffer.seek(0)
    return send_file(
        pdf_buffer,
        mimetype="application/pdf",
        as_attachment=True,
        download_name="joel_cv_resume.pdf",
    )


def extract_pdf_text(file_storage) -> str:
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_file:
        tmp_file.write(file_storage.read())
        temp_path = tmp_file.name

    try:
        text_chunks = []
        with pdfplumber.open(temp_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text() or ""
                text_chunks.append(page_text)
        return "\n".join(text_chunks)
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)


def extract_keywords(text: str) -> List[str]:
    if not text:
        return []

    stop_words = {
        "the",
        "a",
        "an",
        "and",
        "or",
        "for",
        "with",
        "from",
        "into",
        "that",
        "this",
        "these",
        "those",
        "your",
        "our",
        "you",
        "are",
        "was",
        "were",
        "been",
        "being",
        "as",
        "to",
        "of",
        "on",
        "in",
        "by",
        "at",
        "is",
        "it",
        "be",
        "we",
        "will",
        "have",
        "has",
        "had",
        "but",
        "not",
        "more",
        "most",
    }

    tokens = re.findall(r"[A-Za-z][A-Za-z0-9+.-]{1,}", text.lower())
    normalized = []
    for token in tokens:
        if len(token) < 3:
            continue
        if token in stop_words:
            continue
        normalized.append(token)

    if not normalized:
        return []

    freq = {}
    for token in normalized:
        freq[token] = freq.get(token, 0) + 1

    return sorted(freq.keys(), key=lambda x: (-freq[x], x))[:25]


def build_strengths(matched_keywords: List[str], resume_text: str) -> List[str]:
    strengths = []
    if matched_keywords:
        strengths.append(f"Strong keyword alignment with: {', '.join(matched_keywords[:5])}")
    if any(token in resume_text.lower() for token in ["experience", "project", "leadership", "team", "managed", "developed"]):
        strengths.append("Resume demonstrates concrete experience and role-driven impact.")
    if any(token in resume_text.lower() for token in ["python", "sql", "aws", "excel", "javascript", "react", "team", "leadership"]):
        strengths.append("Technical and operational capabilities are clearly presented.")
    if not strengths:
        strengths.append("Formatting and content structure are clear and readable for ATS review.")
    return strengths[:3]


def build_improvements(missing_keywords: List[str]) -> List[str]:
    improvements = []
    if missing_keywords:
        improvements.append(f"Add explicit keywords such as: {', '.join(missing_keywords[:5])}")
    improvements.append("Include measurable outcomes and action verbs in each bullet point.")
    improvements.append("Use a consistent section structure with clear job-title and skill alignment.")
    return improvements[:3]


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
