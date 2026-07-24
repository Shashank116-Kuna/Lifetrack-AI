from fastapi import APIRouter
from sse_starlette.sse import EventSourceResponse
from app.models.schemas import SummarizerRequest
from app.services.ai_service import ai_service

router = APIRouter(prefix="/api/summarizer", tags=["Summarizer"])

SUMMARIZER_PROMPT = """You are an Executive Briefing Specialist. 
Synthesize raw notes/transcripts into Executive Summary, Key Action Items with Owners, and Q&A Terminology Flashcards."""

@router.post("/stream")
async def summarizer_stream(req: SummarizerRequest):
    prompt = f"Style: {req.summary_style}\n\nRaw Content:\n{req.raw_notes}"
    return EventSourceResponse(ai_service.generate_stream(SUMMARIZER_PROMPT, prompt))
