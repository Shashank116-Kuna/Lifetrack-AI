from pydantic import BaseModel, Field
from typing import List, Optional

class ChatRequest(BaseModel):
    message: str = Field(..., description="User chat query")
    history: Optional[List[dict]] = Field(default=[], description="Previous conversation messages")
    custom_context: Optional[str] = Field(default="", description="Optional user context")

class StudyPlanRequest(BaseModel):
    subject: str = Field(..., description="Subject or topic to study")
    timeframe: str = Field(default="4 Weeks", description="Target timeframe")
    daily_hours: str = Field(default="2 Hours", description="Daily available study time")
    target_goal: str = Field(default="Pass with distinction", description="Target score/exam")
    difficulties: Optional[str] = Field(default="", description="Known weak points")

class TaskGeneratorRequest(BaseModel):
    project_title: str = Field(..., description="Project or initiative name")
    description: Optional[str] = Field(default="", description="Contextual details")
    deadline: str = Field(default="1 Week", description="Target completion deadline")
    priority_preference: str = Field(default="High Impact First", description="Priority ranking model")

class SummarizerRequest(BaseModel):
    raw_notes: str = Field(..., description="Raw text, lecture notes, or meeting transcript")
    summary_style: str = Field(default="Executive Briefing", description="Desired summary format")

class GoalBreakdownRequest(BaseModel):
    goal_name: str = Field(..., description="SMART goal statement")
    timeframe: str = Field(default="3 Months", description="Target duration")
    motivation: Optional[str] = Field(default="", description="Why this goal matters")
    obstacle: Optional[str] = Field(default="", description="Anticipated friction points")

class DailyScheduleRequest(BaseModel):
    tasks: List[str] = Field(default=[], description="List of task titles to schedule")
    start_time: str = Field(default="08:00", description="Working day start time")
    end_time: str = Field(default="18:00", description="Working day end time")
    peak_energy_time: str = Field(default="Morning (09:00 - 12:00)", description="Peak focus window")
    break_preference: str = Field(default="Pomodoro 50/10", description="Preferred rest interval")

class ProductivityTipRequest(BaseModel):
    struggle: str = Field(..., description="Productivity challenge or bottleneck")
    context: Optional[str] = Field(default="", description="Work/study environment")
