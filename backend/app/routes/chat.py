from fastapi import APIRouter
from sse_starlette.sse import EventSourceResponse
from app.models.schemas import ChatRequest, ProductivityTipRequest
from app.services.ai_service import ai_service

router = APIRouter(prefix="/api/chat", tags=["Chat & Tips"])

CHAT_SYSTEM_PROMPT = """You are LifeTrack AI, an elite personal productivity coach and mentor. 
Provide clear, structured, encouraging, and actionable guidance in Markdown."""

TIPS_SYSTEM_PROMPT = """You are a Behavioral Productivity Scientist. 
Provide 3-5 hyper-tailored, science-backed productivity tips customized to the user's challenge."""

@router.post("/stream")
async def chat_stream(request: ChatRequest):
    prompt = ""
    if request.custom_context:
        prompt += f"[User Context: {request.custom_context}]\n\n"
    if request.history:
        prompt += "Previous History:\n"
        for h in request.history:
            prompt += f"{h.get('role', 'user')}: {h.get('content', '')}\n"
    prompt += f"User: {request.message}"

    return EventSourceResponse(ai_service.generate_stream(CHAT_SYSTEM_PROMPT, prompt))

@router.post("/tips/stream")
async def productivity_tips_stream(request: ProductivityTipRequest):
    prompt = f"Struggle: {request.struggle}\nContext: {request.context}"
    return EventSourceResponse(ai_service.generate_stream(TIPS_SYSTEM_PROMPT, prompt))
