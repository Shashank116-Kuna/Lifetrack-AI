from fastapi import APIRouter
from sse_starlette.sse import EventSourceResponse
from app.models.schemas import StudyPlanRequest, TaskGeneratorRequest, GoalBreakdownRequest, DailyScheduleRequest
from app.services.ai_service import ai_service

router = APIRouter(prefix="/api/planner", tags=["Planners & Generators"])

STUDY_PROMPT = "You are an expert AI Study Architect. Generate a structured learning roadmap with active recall strategies."
TASK_PROMPT = "You are a Project Deconstruction Specialist. Break down high-level initiatives into prioritized task steps."
GOAL_PROMPT = "You are a Goal Optimization Specialist. Deconstruct long-term goals into milestones and daily habits."
SCHEDULE_PROMPT = "You are a Master Chronotype Scheduler. Create an hourly timeblock agenda optimized for energy windows."

@router.post("/study/stream")
async def study_plan_stream(req: StudyPlanRequest):
    prompt = f"Subject: {req.subject}\nTimeframe: {req.timeframe}\nDaily Hours: {req.daily_hours}\nTarget Goal: {req.target_goal}\nDifficulties: {req.difficulties}"
    return EventSourceResponse(ai_service.generate_stream(STUDY_PROMPT, prompt))

@router.post("/task-generator/stream")
async def task_generator_stream(req: TaskGeneratorRequest):
    prompt = f"Project: {req.project_title}\nDescription: {req.description}\nDeadline: {req.deadline}\nPriority Model: {req.priority_preference}"
    return EventSourceResponse(ai_service.generate_stream(TASK_PROMPT, prompt))

@router.post("/goal/stream")
async def goal_breakdown_stream(req: GoalBreakdownRequest):
    prompt = f"Goal: {req.goal_name}\nTimeframe: {req.timeframe}\nMotivation: {req.motivation}\nObstacle: {req.obstacle}"
    return EventSourceResponse(ai_service.generate_stream(GOAL_PROMPT, prompt))

@router.post("/schedule/stream")
async def daily_schedule_stream(req: DailyScheduleRequest):
    prompt = f"Working Hours: {req.start_time} - {req.end_time}\nPeak Energy: {req.peak_energy_time}\nRest Preference: {req.break_preference}\nTasks: {', '.join(req.tasks)}"
    return EventSourceResponse(ai_service.generate_stream(SCHEDULE_PROMPT, prompt))
