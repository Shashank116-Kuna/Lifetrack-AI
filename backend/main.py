from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.utils.config import settings
from app.utils.logger import logger
from app.routes import chat, planner, summarizer

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="Production FastAPI Backend for LifeTrack AI Assistant"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router)
app.include_router(planner.router)
app.include_router(summarizer.router)

@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.VERSION,
        "has_gemini_key": bool(settings.GEMINI_API_KEY)
    }

if __name__ == "__main__":
    import uvicorn
    logger.info("Starting LifeTrack AI FastAPI App on port 8000...")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
