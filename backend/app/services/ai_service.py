import os
import json
from google import genai
from google.genai import types
from app.utils.config import settings
from app.utils.logger import logger

class AIService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
        if self.api_key:
            self.client = genai.Client(api_key=self.api_key)
        else:
            self.client = None
            logger.warning("GEMINI_API_KEY is missing in AIService initialization.")

    async def generate_stream(self, system_instruction: str, user_prompt: str):
        if not self.client:
            yield "data: {\"error\": \"GEMINI_API_KEY is not configured on backend.\"}\n\n"
            yield "data: [DONE]\n\n"
            return

        try:
            response = self.client.models.generate_content_stream(
                model="gemini-3.6-flash",
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=0.7,
                )
            )

            for chunk in response:
                if chunk.text:
                    payload = json.dumps({"text": chunk.text})
                    yield f"data: {payload}\n\n"

            yield "data: [DONE]\n\n"

        except Exception as e:
            logger.error(f"Error in AIService streaming: {e}")
            payload = json.dumps({"error": str(e)})
            yield f"data: {payload}\n\n"
            yield "data: [DONE]\n\n"

ai_service = AIService()
