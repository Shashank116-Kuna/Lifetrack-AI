# LifeTrack AI — Project Report & Architectural Specification

## 1. Project Concept Note
**Project Title**: LifeTrack AI — Smart AI Productivity & Learning Assistant  
**Domain**: Artificial Intelligence, Cloud Computing, Full-Stack Software Engineering, Behavioral Productivity  

### Executive Summary
LifeTrack AI is an AI-powered productivity workspace designed to eliminate cognitive overload, task friction, and study inefficiency. By pairing generative AI streaming capabilities (Gemini 3.6 Flash) with proven behavioral frameworks (Pomodoro, Eisenhower Matrix, Spaced Repetition, Timeboxing), LifeTrack AI helps students, software engineers, and executives organize tasks, generate study roadmaps, summarize notes, and auto-schedule daily agendas.

---

## 2. System Architecture Diagram (Mermaid)

```mermaid
graph TD
    User([User Browser]) -->|HTTP / SSE Stream| NginxProxy[Nginx Ingress / Cloud Run]
    NginxProxy -->|Port 3000| ExpressServer[Express Full-Stack Server / Vite SPA]
    
    subgraph Express Backend
        ExpressServer --> HealthAPI[/api/health]
        ExpressServer --> ChatAPI[/api/chat/stream]
        ExpressServer --> StudyAPI[/api/study-plan/stream]
        ExpressServer --> TaskAPI[/api/task-generator/stream]
        ExpressServer --> SummarizerAPI[/api/summarizer/stream]
        ExpressServer --> GoalAPI[/api/goal-breakdown/stream]
        ExpressServer --> ScheduleAPI[/api/daily-schedule/stream]
    end

    subgraph FastAPI Service (Optional Microservice)
        FastAPI[FastAPI Service :8000] --> ChatRoute[/api/chat/stream]
        FastAPI --> PlannerRoute[/api/planner/*]
    end

    ChatAPI -->|Server-Sent Events| GeminiSDK[@google/genai SDK]
    StudyAPI -->|Server-Sent Events| GeminiSDK
    TaskAPI -->|Server-Sent Events| GeminiSDK
    SummarizerAPI -->|Server-Sent Events| GeminiSDK
    
    GeminiSDK -->|HTTPS / API Key| GeminiAPI[Google Gemini 3.6 Flash API]
```

---

## 3. Sequence Diagram (AI Request Lifecycle)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React Client (Vite)
    participant Backend as Express Server (Node.js)
    participant Gemini as Google Gemini AI API

    User->>Frontend: Enter project title & click "Deconstruct Tasks"
    Frontend->>Backend: POST /api/task-generator/stream (JSON Payload)
    Backend->>Gemini: ai.models.generateContentStream(model, prompt, systemInstruction)
    
    loop Chunk Streaming via Server-Sent Events (SSE)
        Gemini-->>Backend: Text Stream Chunk
        Backend-->>Frontend: SSE Event data: {"text": "Chunk..."}
        Frontend-->>User: Render real-time markdown text
    end

    Backend-->>Frontend: SSE Event data: [DONE]
    User->>Frontend: Click "Add Tasks to Dashboard"
    Frontend->>Frontend: Update local state & LocalStorage
```

---

## 4. Deployment Diagram (AWS App Runner / Cloud Run Containers)

```mermaid
graph LR
    subgraph Client Layer
        Browser[Client Web Browser]
    end

    subgraph AWS Cloud / App Runner
        AppRunner[AWS App Runner Service]
        AppRunner -->|Port 3000| Container[Docker Container: LifeTrack AI]
        Container --> NodeEnv[Node.js Runtime & Dist Server]
    end

    subgraph External Cloud Services
        GeminiService[Google Gemini AI API]
    end

    Browser -->|HTTPS TLS 1.3| AppRunner
    Container -->|Secure Outbound HTTPS| GeminiService
```

---

## 5. Data Model Schema (Entity-Relationship)

```mermaid
erDiagram
    TASK {
        string id PK
        string title
        string priority
        string category
        int estimatedMinutes
        boolean completed
        string dueDate
    }

    GOAL {
        string id PK
        string title
        string category
        string timeframe
        int progress
        string dailyHabit
        string createdAt
    }

    GOAL_MILESTONE {
        string id PK
        string goalId FK
        string text
        boolean completed
    }

    SCHEDULE_ITEM {
        string id PK
        string time
        string activity
        string category
        boolean completed
    }

    CHAT_MESSAGE {
        string id PK
        string role
        string content
        string timestamp
    }

    GOAL ||--o{ GOAL_MILESTONE : contains
```

---

## 6. Challenges & Solutions

| Challenge | Root Cause | Engineering Solution |
| :--- | :--- | :--- |
| **Streaming UI Flickering** | Rapid incremental chunk updates causing DOM reflow | Implemented SSE streaming line parser paired with ReactMarkdown state buffering |
| **API Key Security** | Client-side SDK calls risk exposing API keys | Migrated all `@google/genai` calls strictly to server-side routes (`server.ts`) |
| **Container Port Routing** | Cloud Run / App Runner requires hardcoded port | Configured Express and Dockerfile to strictly expose and listen on port `3000` |
| **Context Memory Loss in Chat** | Stateless HTTP requests lose chat context | Implemented client history buffer (last 6 turns) injected into AI system prompts |

---

## 7. Key Learning Outcomes
1. **Server-Sent Events (SSE)** provide a lightweight, robust streaming solution for real-time generative AI interfaces.
2. **Server-side API Proxying** ensures API keys remain 100% confidential.
3. **Multi-stage Docker builds** reduce production image sizes drastically by separating build-time Vite assets from production Node execution.
