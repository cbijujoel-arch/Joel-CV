import json
import os
import re
from typing import List

import requests


class AIService:
    def __init__(self):
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "").strip()
        self.gemini_api_key = os.getenv("GEMINI_API_KEY", "").strip()

    def enhance_bullets(self, bullets: List[str]) -> List[str]:
        cleaned = [self._clean_text(item) for item in bullets if self._clean_text(item)]
        if not cleaned:
            return []

        if self.openai_api_key:
            try:
                return self._call_openai(cleaned)
            except Exception:
                pass

        if self.gemini_api_key:
            try:
                return self._call_gemini(cleaned)
            except Exception:
                pass

        return [self._fallback_bullet(bullet) for bullet in cleaned]

    def _call_openai(self, bullets: List[str]) -> List[str]:
        payload = {
            "model": "gpt-4o-mini",
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "You are an expert resume writer and ATS specialist. Rewrite each bullet point "
                        "into a stronger, quantified, impact-driven achievement statement. Keep it concise, "
                        "professional, and ATS-friendly. Output valid JSON as an array of strings only."
                    ),
                },
                {
                    "role": "user",
                    "content": json.dumps({"bullets": bullets}),
                },
            ],
            "temperature": 0.4,
            "response_format": {"type": "json_object"},
        }

        response = requests.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {self.openai_api_key}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=30,
        )
        response.raise_for_status()
        data = response.json()
        content = data["choices"][0]["message"]["content"]
        parsed = json.loads(content)

        if isinstance(parsed, dict) and "bullets" in parsed:
            return [self._clean_text(item) for item in parsed["bullets"] if self._clean_text(item)]
        if isinstance(parsed, list):
            return [self._clean_text(item) for item in parsed if self._clean_text(item)]
        raise ValueError("Unexpected response format from OpenAI.")

    def _call_gemini(self, bullets: List[str]) -> List[str]:
        prompt = (
            "Rewrite the following resume bullets into stronger, measurable, ATS-friendly accomplishments. "
            "Output only a JSON array of strings.\n\n" + json.dumps({"bullets": bullets})
        )

        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.4},
        }
        response = requests.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={self.gemini_api_key}",
            json=payload,
            timeout=30,
        )
        response.raise_for_status()
        result = response.json()
        text = result["candidates"][0]["content"]["parts"][0]["text"]

        text = text.strip()
        if text.startswith("```"):
            text = text.replace("```json", "").replace("```", "").strip()

        parsed = json.loads(text)
        if isinstance(parsed, list):
            return [self._clean_text(item) for item in parsed if self._clean_text(item)]
        if isinstance(parsed, dict) and "bullets" in parsed:
            return [self._clean_text(item) for item in parsed["bullets"] if self._clean_text(item)]
        raise ValueError("Unexpected response format from Gemini.")

    def _fallback_bullet(self, bullet: str) -> str:
        text = self._clean_text(bullet)
        if not text:
            return ""

        if text.endswith("."):
            text = text[:-1]

        lower_text = text.lower()
        action_words = [
            "Built",
            "Improved",
            "Led",
            "Optimized",
            "Developed",
            "Delivered",
            "Increased",
            "Reduced",
            "Automated",
            "Streamlined",
        ]

        action = next((word for word in action_words if word.lower() in lower_text), "Delivered")
        normalized_text = text
        if normalized_text.lower().startswith(action.lower()):
            normalized_text = normalized_text[len(action):].lstrip()

        if action.lower() == "delivered" and not any(word in lower_text for word in ["built", "improved", "led", "optimized", "developed", "increased", "reduced", "automated", "streamlined"]):
            return f"Delivered {normalized_text.lower()} to improve performance, increase efficiency, and support measurable business outcomes."

        if any(char.isdigit() for char in normalized_text):
            return f"{action} {normalized_text} to drive measurable business impact and improve operational performance."

        return f"{action} {normalized_text} to improve efficiency, support business goals, and deliver measurable outcomes."

    @staticmethod
    def _clean_text(value) -> str:
        if value is None:
            return ""
        text = str(value).strip()
        text = re.sub(r"^[-*•\s]+", "", text)
        return text.strip()
