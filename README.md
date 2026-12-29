# Inference Gateway

A self-hosted, extensible AI inference platform that exposes locally hosted AI models through secure, standardised APIs.

Inference Gateway provides a unified interface for consuming LLM, image generation, video generation and other GPU-intensive AI capabilities without exposing the underlying inference engines.

The platform is designed to run on personal GPU infrastructure initially, with the flexibility to integrate cloud inference providers and additional compute resources in the future.

## 1. Vision

Build a reusable AI inference infrastructure that allows applications to consume locally hosted AI capabilities through standardised APIs.

The initial deployment will use a Windows machine equipped with an NVIDIA RTX 5070 Ti GPU.

The platform will expose three primary capabilities:

1. **LLM Inference:** Text generation, conversational AI and embeddings through Ollama.
2. **Image Generation:** Image generation and image processing through ComfyUI.
3. **Video Generation:** Text-to-video and image-to-video generation through ComfyUI.

The architecture must remain independent of specific inference engines.

Applications consuming the APIs should never need to know whether a request is processed by Ollama, ComfyUI or another inference engine.

### Design principles

- Engine independence.
- Model independence.
- API-first architecture.
- Modular and reusable components.
- Asynchronous execution for long-running operations.
- Secure remote accessibility.
- Configurable inference providers.
- Extensible model and workflow management.
- Separation of API logic and inference execution.
- Compatibility with future cloud GPU infrastructure.

## 2. Primary Objectives

### 2.1 Unified API Platform

Expose all supported inference capabilities through a single backend.

### 2.2 Web-Based Management Interface

Provide a web application that allows users to:

- Interact with LLMs.
- Generate images.
- Generate videos.
- Select available models.
- Configure inference parameters.
- Monitor generation progress.
- Access generated outputs.
- View generation history.
- Monitor GPU and inference-engine availability.

### 2.3 External API Consumption

Allow external applications such as GearONE to consume inference capabilities through authenticated APIs.

### 2.4 Remote Accessibility

Make the platform accessible over the internet without exposing local inference engines directly.

### 2.5 Future Extensibility

Support additional inference capabilities without requiring architectural changes.

Potential future capabilities:

- Speech-to-text.
- Text-to-speech.
- OCR.
- Document processing.
- Image enhancement.
- Audio generation.
- Video processing.
- Embeddings.
- Multimodal inference.
- Agent execution.

---

## 3. Technology Stack

| Component | Technology |
|---|---|
| Backend | Python |
| API Framework | FastAPI |
| API Validation | Pydantic |
| HTTP Client | HTTPX |
| ASGI Server | Uvicorn |
| LLM Engine | Ollama |
| Image/Video Engine | ComfyUI |
| Initial Database | SQLite |
| Future Database | PostgreSQL |
| Job Management | Redis + Background Workers |
| Frontend | React + TypeScript |
| UI Styling | Tailwind CSS |
| Authentication | API Keys + JWT |
| External Access | Cloudflare Tunnel |
| Deployment | Docker-compatible architecture |

Dependencies should be introduced only when required.

The initial implementation should avoid unnecessary infrastructure.

---

# 4. Architecture

```text
                    EXTERNAL CLIENTS
                           |
                +----------+----------+
                |          |          |
              GEARONE    WEB UI    OTHER APPS
                |          |          |
                +----------+----------+
                           |
                           v
                    API GATEWAY
                           |
                           v
                    CORE BACKEND
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
      IMAGE API         VIDEO API         LLM API
          |                |                |
          +----------------+----------------+
                           |
                           v
                    AI ORCHESTRATOR
                           |
                +----------+----------+
                |                     |
                v                     v
          COMFYUI ADAPTER        OLLAMA ADAPTER
                |                     |
                v                     v
          COMFYUI ENGINE         OLLAMA ENGINE
                |                     |
                +----------+----------+
                           |
                           v
                       GPU LAYER
                       RTX 5070 Ti
```

### Architectural separation

**API Layer**

Responsible for HTTP requests, validation, authentication and responses.

**Service Layer**

Responsible for application-level operations, request processing and orchestration.

**Inference Adapter Layer**

Responsible for communicating with individual inference engines.

**Infrastructure Layer**

Responsible for database access, storage, job management and configuration.

**Frontend Layer**

Responsible for interacting with the platform through public APIs.

---

# 5. Project Folder Structure

The project should follow a modular architecture that supports adding new capabilities without modifying unrelated modules.

```text
inference-gateway/
│
├── backend/
│   │
│   ├── app/
│   │   │
│   │   ├── api/
│   │   │   ├── dependencies/
│   │   │   │   ├── authentication.py
│   │   │   │   └── permissions.py
│   │   │   │
│   │   │   └── v1/
│   │   │       ├── router.py
│   │   │       │
│   │   │       ├── endpoints/
│   │   │       │   ├── images.py
│   │   │       │   ├── videos.py
│   │   │       │   ├── chat.py
│   │   │       │   ├── completions.py
│   │   │       │   ├── embeddings.py
│   │   │       │   ├── models.py
│   │   │       │   ├── jobs.py
│   │   │       │   └── health.py
│   │   │       │
│   │   │       └── schemas/
│   │   │
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   ├── exceptions.py
│   │   │   ├── logging.py
│   │   │   └── constants.py
│   │   │
│   │   ├── modules/
│   │   │   │
│   │   │   ├── inference/
│   │   │   │   ├── orchestrator.py
│   │   │   │   ├── registry.py
│   │   │   │   └── interfaces/
│   │   │   │       ├── base_engine.py
│   │   │   │       └── base_provider.py
│   │   │   │
│   │   │   ├── image/
│   │   │   │   ├── service.py
│   │   │   │   └── schemas.py
│   │   │   │
│   │   │   ├── video/
│   │   │   │   ├── service.py
│   │   │   │   └── schemas.py
│   │   │   │
│   │   │   ├── llm/
│   │   │   │   ├── service.py
│   │   │   │   └── schemas.py
│   │   │   │
│   │   │   ├── embeddings/
│   │   │   │   ├── service.py
│   │   │   │   └── schemas.py
│   │   │   │
│   │   │   ├── jobs/
│   │   │   │   ├── service.py
│   │   │   │   ├── manager.py
│   │   │   │   └── schemas.py
│   │   │   │
│   │   │   ├── models/
│   │   │   │   ├── service.py
│   │   │   │   └── schemas.py
│   │   │   │
│   │   │   └── providers/
│   │   │       ├── service.py
│   │   │       └── registry.py
│   │   │
│   │   ├── engines/
│   │   │   │
│   │   │   ├── ollama/
│   │   │   │   ├── client.py
│   │   │   │   ├── adapter.py
│   │   │   │   └── mapper.py
│   │   │   │
│   │   │   ├── comfyui/
│   │   │   │   ├── client.py
│   │   │   │   ├── adapter.py
│   │   │   │   ├── websocket.py
│   │   │   │   └── mapper.py
│   │   │   │
│   │   │   └── future_engines/
│   │   │
│   │   ├── infrastructure/
│   │   │   │
│   │   │   ├── database/
│   │   │   │   ├── connection.py
│   │   │   │   ├── models.py
│   │   │   │   └── repositories/
│   │   │   │
│   │   │   ├── storage/
│   │   │   │   ├── local.py
│   │   │   │   └── manager.py
│   │   │   │
│   │   │   ├── queue/
│   │   │   │   ├── manager.py
│   │   │   │   └── workers.py
│   │   │   │
│   │   │   └── monitoring/
│   │   │       ├── gpu.py
│   │   │       └── engines.py
│   │   │
│   │   └── main.py
│   │
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── api/
│   │
│   ├── migrations/
│   │
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
│
├── frontend/
│   └── (React application)
│
├── configs/
│   ├── models/
│   ├── workflows/
│   │   ├── image/
│   │   └── video/
│   └── providers/
│
├── storage/
│   ├── generated/
│   │   ├── images/
│   │   └── videos/
│   ├── uploads/
│   └── temporary/
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DEVELOPMENT.md
│   └── DEPLOYMENT.md
│
├── scripts/
│
├── .gitignore
├── docker-compose.yml
└── README.md
```

### Folder Structure Guidelines

The folder structure must remain extensible.

1. Each inference capability belongs in its own module.
2. Inference-engine integrations must remain independent of API endpoints.
3. API endpoints must not communicate directly with Ollama or ComfyUI.
4. Services must use engine adapters through defined interfaces.
5. Shared configuration must reside in the core configuration layer.
6. Storage implementation must be replaceable.
7. Database access must be isolated behind repositories.
8. New inference engines should be added without modifying existing engine integrations.
9. New API versions must be supported without breaking existing clients.
10. Provider-specific configurations must not be hardcoded into business logic.

The structure is a logical separation, not a requirement to create a separate deployable microservice for every folder.

---

# 6. API Specifications

All APIs must use versioning.

Base URL:

```text
/api/v1
```

## 6.1 Image APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /images/generations | Generate an image |
| POST | /images/edits | Modify an existing image |
| GET | /images/models | List image models |

Example:

```json
{
  "model": "flux",
  "prompt": "A cinematic landscape",
  "negative_prompt": "blurry, low quality",
  "width": 1024,
  "height": 1024,
  "seed": -1
}
```

## 6.2 Video APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /videos/generations | Generate a video |
| GET | /videos/{id} | Get video generation status |
| GET | /videos/models | List video models |

Support:

- Text-to-video.
- Image-to-video.
- Configurable duration.
- Configurable resolution.
- Model selection.
- Generation progress.

## 6.3 LLM APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /chat/completions | Chat completion |
| POST | /completions | Text completion |
| POST | /embeddings | Generate embeddings |
| GET | /llm/models | List LLM models |

Where practical, use OpenAI-compatible request and response formats to simplify integration with external applications and SDKs.

Support:

- Streaming responses.
- Non-streaming responses.
- Model selection.
- System prompts.
- Temperature.
- Token limits.
- Conversation messages.

## 6.4 Platform APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | API health |
| GET | /models | All available models |
| GET | /jobs | List jobs |
| GET | /jobs/{id} | Job status |
| GET | /providers | Registered inference providers |
| GET | /providers/health | Provider availability |

---

# 7. Asynchronous Job Management

Image and video generation must support asynchronous processing.

A generation request should not require the client to maintain an HTTP connection until processing finishes.

Example request:

```http
POST /api/v1/videos/generations
```

Example response:

```json
{
  "job_id": "job_12345",
  "status": "queued",
  "created_at": "2026-12-21T10:00:00Z"
}
```

The client can subsequently request:

```http
GET /api/v1/jobs/job_12345
```

Possible job states:

- QUEUED
- VALIDATING
- PROCESSING
- COMPLETED
- FAILED
- CANCELLED

Completed jobs should expose their output through a controlled download endpoint.

The job manager must eventually support:

- Job prioritisation.
- Execution limits.
- Cancellation.
- Retry policies.
- Failure tracking.
- Persistent job state.
- Resource-aware scheduling.

---

# 8. Model Registry

Models must not be hardcoded into API endpoints.

The model registry should maintain:

- Model identifier.
- Display name.
- Model type.
- Inference engine.
- Model version.
- Supported capabilities.
- Availability.
- Configuration.
- Default parameters.

Example:

```json
{
  "id": "image-model-01",
  "name": "FLUX",
  "type": "image",
  "engine": "comfyui",
  "capabilities": [
    "text-to-image",
    "image-to-image"
  ],
  "status": "available"
}
```

The registry should eventually discover available models from connected inference engines and allow manual configuration where discovery is insufficient.

---

# 9. Inference Engine Adapters

This is a critical architectural component.

The application must communicate with inference engines through adapters.

### Ollama Adapter

Responsible for:

- Model discovery.
- Chat completion.
- Text generation.
- Streaming.
- Embedding generation.
- Engine health checks.

### ComfyUI Adapter

Responsible for:

- Workflow submission.
- Workflow parameter mapping.
- Execution tracking.
- WebSocket progress updates.
- Output retrieval.
- Error handling.

The API layer must never depend on ComfyUI-specific workflow formats or Ollama-specific response structures.

All engine-specific transformations belong inside their respective adapters.

---

# 10. Security

Since the APIs will be accessible globally, security must be implemented before public exposure.

Requirements:

- API key authentication.
- JWT-based user authentication for the management interface.
- HTTPS.
- Rate limiting.
- Request validation.
- File upload validation.
- Request size restrictions.
- Access logging.
- API key revocation.
- Secure secret management.

Ollama and ComfyUI must remain accessible only through the local machine or trusted internal network.

Only the FastAPI application should be exposed through the public tunnel.

---

# 11. Remote Access

Initial deployment will run on Windows.

Proposed connectivity:

```text
External Application
        |
        v
api.example.com
        |
        v
Cloudflare
        |
        v
Cloudflare Tunnel
        |
        v
Windows PC
        |
        v
FastAPI Backend
        |
        v
Local Inference Engines
```

Requirements:

- No direct public exposure of GPU inference engines.
- No dependency on static public IP addresses.
- Secure external API access.
- Configurable domain.
- Health monitoring.
- Graceful handling of unavailable local services.

The platform is expected to be available only when the host computer and required services are running.

---

## Permanent ngrok domain

Copy the root `.env.example` file to `.env` and set:

```text
NGROK_AUTHTOKEN=your-authtoken
```

Start the application and tunnel:

```powershell
docker compose up --build -d
docker compose --profile tunnel up -d ngrok
```

The ngrok agent uses the one stable development domain assigned to your free account. Read the public URL from:

```powershell
docker compose logs ngrok
```

The ngrok endpoint forwards to the local frontend, which proxies `/api` and `/storage` requests to the Docker backend.

### Automatic startup on Windows

After configuring `.env`, install a Windows Startup-folder shortcut that starts Ollama, Comfy Desktop, Docker, Giva, and ngrok after logon:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-startup.ps1
```

Startup output is written to `scripts/startup.log`.

To remove the startup shortcut:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-startup.ps1 -Uninstall
```

You can also start everything immediately without installing the task:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1
```

---

# 12. Development Roadmap

Implementation must happen incrementally.

## Phase 1: Backend Foundation

- Create Python backend project.
- Configure FastAPI.
- Establish application configuration.
- Create API versioning.
- Implement health endpoint.
- Establish module structure.
- Configure logging and exception handling.

Deliverable: A running backend application.

## Phase 2: Ollama Integration

- Implement Ollama adapter.
- Discover installed models.
- Implement chat completion.
- Implement streaming.
- Implement text completion.
- Implement embeddings.
- Add engine health monitoring.

Deliverable: Working LLM APIs.

## Phase 3: ComfyUI Integration

- Implement ComfyUI adapter.
- Configure workflow management.
- Implement image generation.
- Implement image editing.
- Implement video generation.
- Implement progress tracking.
- Implement output retrieval.

Deliverable: Working image and video APIs.

## Phase 4: Unified Job Management

- Implement asynchronous execution.
- Introduce job persistence.
- Add status tracking.
- Add cancellation.
- Add failure handling.
- Introduce background workers where required.

Deliverable: Unified job management.

## Phase 5: Model and Provider Management

- Implement model registry.
- Implement provider registry.
- Add model discovery.
- Add availability tracking.
- Add configurable model parameters.

Deliverable: Extensible inference management.

## Phase 6: Authentication and Security

- Implement API keys.
- Implement JWT authentication.
- Add request limits.
- Add rate limiting.
- Implement access logging.

Deliverable: Secured APIs.

## Phase 7: Remote Deployment

- Configure Cloudflare Tunnel.
- Configure domain.
- Configure HTTPS.
- Test external API access.
- Validate authentication remotely.

Deliverable: Globally accessible inference APIs.

## Phase 8: Web Application

Build the React application with:

- Dashboard.
- AI Chat.
- Image Studio.
- Video Studio.
- Model Management.
- Job Management.
- API Management.
- GPU Monitoring.

Deliverable: Complete web-based management interface.

---

# 13. Development Rules

All future development must follow these rules.

1. Do not tightly couple the backend to a particular inference engine.
2. Do not hardcode model names or workflow configurations.
3. Do not expose internal engine endpoints publicly.
4. Do not put inference logic inside API route handlers.
5. Use asynchronous execution for long-running workloads.
6. Keep API contracts independent of internal implementations.
7. Maintain API documentation.
8. Write unit tests for services and adapters.
9. Keep configuration environment-driven.
10. Avoid premature microservice decomposition.
11. Maintain backward compatibility for published APIs.
12. Design every module for potential reuse outside this project.

## 14. Initial Development Environment

Target machine:

- Operating System: Windows 11.
- GPU: NVIDIA RTX 5070 Ti.
- VRAM: 16GB.
- LLM Runtime: Ollama.
- Image/Video Runtime: ComfyUI.

Default local endpoints:

| Service | Address |
|---|---|
| Backend | http://127.0.0.1:8000 |
| Ollama | http://127.0.0.1:11434 |
| ComfyUI | http://127.0.0.1:8188 |

These addresses must be configurable through environment variables.

## 15. Definition of Success

The initial platform will be considered successful when:

1. Ollama models can be accessed through the unified API.
2. ComfyUI image workflows can be triggered through the API.
3. ComfyUI video workflows can be triggered through the API.
4. Clients can track asynchronous generation jobs.
5. Generated outputs can be retrieved remotely.
6. Models can be registered and selected dynamically.
7. APIs are protected by authentication.
8. External applications can access the APIs securely.
9. The platform works without exposing Ollama or ComfyUI directly.
10. New inference engines can be integrated without restructuring the entire application.

---

**Long-term direction**

Inference Gateway should evolve into a reusable AI inference infrastructure rather than remain a personal GPU control panel.

It should be capable of supporting multiple inference engines, models, compute providers and consuming applications.

GearONE will be one of its consumers, but the platform must remain completely independent of GearONE's business logic and application architecture.