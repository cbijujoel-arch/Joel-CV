import io
from typing import Any, Dict, List

from reportlab.lib import colors
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer


class PDFService:
    def generate_resume_pdf(self, resume_data: Dict[str, Any]) -> io.BytesIO:
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=LETTER,
            rightMargin=0.7 * inch,
            leftMargin=0.7 * inch,
            topMargin=0.6 * inch,
            bottomMargin=0.6 * inch,
        )

        styles = getSampleStyleSheet()
        styles.add(
            ParagraphStyle(
                name="ATSHeader",
                fontName="Helvetica-Bold",
                fontSize=20,
                leading=24,
                spaceAfter=6,
                textColor=colors.black,
            )
        )
        styles.add(
            ParagraphStyle(
                name="ATSTitle",
                fontName="Helvetica-Bold",
                fontSize=13,
                leading=16,
                textColor=colors.black,
                spaceBefore=14,
                spaceAfter=6,
            )
        )
        styles.add(
            ParagraphStyle(
                name="ATSBody",
                fontName="Helvetica",
                fontSize=10,
                leading=13,
                textColor=colors.black,
                spaceAfter=4,
            )
        )
        styles.add(
            ParagraphStyle(
                name="ATSSummary",
                fontName="Helvetica",
                fontSize=10,
                leading=13,
                textColor=colors.black,
                spaceAfter=6,
            )
        )

        personal = resume_data.get("personal_info", {})
        full_name = personal.get("name") or "Your Name"
        title = personal.get("title") or "Professional"
        email = personal.get("email") or ""
        phone = personal.get("phone") or ""
        location = personal.get("location") or ""
        website = personal.get("website") or ""
        linkedin = personal.get("linkedin") or ""

        header_line = " | ".join(filter(None, [email, phone, location, website, linkedin]))

        story = []
        story.append(Paragraph(full_name, styles["ATSHeader"]))
        if title:
            story.append(Paragraph(title, styles["ATSBody"]))
        if header_line:
            story.append(Paragraph(header_line, styles["ATSBody"]))
        story.append(Spacer(1, 0.12 * inch))

        summary = resume_data.get("summary") or ""
        if summary:
            story.append(Paragraph("Professional Summary", styles["ATSTitle"]))
            story.append(Paragraph(summary, styles["ATSSummary"]))

        self._add_section(story, "Experience", resume_data.get("experience", []), styles)
        self._add_section(story, "Education", resume_data.get("education", []), styles)
        self._add_skills(story, resume_data.get("skills", []), styles)
        self._add_projects(story, resume_data.get("projects", []), styles)

        doc.build(story)
        buffer.seek(0)
        return buffer

    def _add_section(self, story, title: str, items: List[Dict[str, Any]], styles) -> None:
        if not items:
            return
        story.append(Paragraph(title, styles["ATSTitle"]))

        for item in items:
            if isinstance(item, dict):
                role = item.get("role") or item.get("degree") or item.get("name") or "Role"
                company = item.get("company") or item.get("school") or item.get("institution") or ""
                dates = item.get("dates") or item.get("period") or ""
                location = item.get("location") or ""

                label = f"<b>{role}</b>"
                if company:
                    label += f" | {company}"
                if dates:
                    label += f" | {dates}"
                if location:
                    label += f" | {location}"
                story.append(Paragraph(label, styles["ATSBody"]))

                bullets = item.get("bullets") or []
                if isinstance(bullets, str):
                    bullets = [bullets]
                for bullet in bullets:
                    if bullet:
                        story.append(Paragraph(f"• {bullet}", styles["ATSBody"]))
            else:
                story.append(Paragraph(str(item), styles["ATSBody"]))

    def _add_skills(self, story, skills: Any, styles) -> None:
        if not skills:
            return
        story.append(Paragraph("Skills", styles["ATSTitle"]))
        if isinstance(skills, str):
            skills_list = [item.strip() for item in skills.split(",") if item.strip()]
        elif isinstance(skills, list):
            skills_list = [str(item).strip() for item in skills if str(item).strip()]
        else:
            skills_list = []

        if skills_list:
            story.append(Paragraph(", ".join(skills_list), styles["ATSBody"]))

    def _add_projects(self, story, projects: List[Dict[str, Any]], styles) -> None:
        if not projects:
            return
        story.append(Paragraph("Projects", styles["ATSTitle"]))
        for project in projects:
            if not isinstance(project, dict):
                continue
            name = project.get("name") or "Project"
            description = project.get("description") or ""
            bullets = project.get("bullets") or []
            story.append(Paragraph(f"<b>{name}</b>", styles["ATSBody"]))
            if description:
                story.append(Paragraph(description, styles["ATSBody"]))
            for bullet in bullets:
                if bullet:
                    story.append(Paragraph(f"• {bullet}", styles["ATSBody"]))
