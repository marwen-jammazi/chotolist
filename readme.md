# AI Chat Todo App (`chotolist`)

A full-stack conversational AI application that lets you chat naturally about any topic while automatically filtering blocked words and extracting actionable tasks into a todo list.

## Tech Stack

* **Frontend:** Angular (Port `4200`)
* **Core Backend & Database:** Spring Boot / Java 17+ with H2 / PostgreSQL (Port `8080`)
* **AI Gateway Service:** Node.js & Express with LLM SDK integration (Port `3000`)

## Architecture

```
Angular (4200)  --->  Spring Boot (8080)  --->  Node.js AI Service (3000)  --->  LLM API
                          |
                       Database (H2 -> PostgreSQL)
```

| Service | Port | Responsibility |
| :--- | :--- | :--- |
| **Angular (`frontend/`)** | `4200` | Chat interface, todo list management, word filter settings UI; communicates exclusively with Spring Boot. |
| **Spring Boot (`backend/`)** | `8080` | Business logic, word sanitization, todo CRUD, chat persistence, orchestration with the Node AI service, and future JWT auth. |
| **Node.js (`ai-service/`)** | `3000` | LLM communication, multi-turn conversation handling, and structured JSON task extraction. |

## Features

* **General-Purpose AI Chat:** Talk about anything—questions, coding, advice, or casual conversation—backed by multi-turn conversation history (last 10–20 messages).
* **Automatic Todo Extraction:** Actionable items mentioned in chat (e.g., *"Remind me to buy milk and call mom"*) are automatically extracted as structured tasks and saved to your todo list, while casual messages leave your list untouched.
* **Word Filter Safety Layer:** Configurable list of blocked words sanitized via whole-word, case-insensitive regex matching (`***`) before messages are stored or sent to the AI.
* **Full Todo Management:** View, create, toggle completion, and delete tasks in real time alongside your chat.
* **Persistent Chat History:** Messages and responses are stored in the database.

## UI & UX Design

### Layout Structure
* **Split-Screen Workspace:** A two-column desktop layout (stacking cleanly on mobile) with the **Chat Panel** on the left and the **Todo List Panel** on the right, keeping conversation and action items visible simultaneously without context switching.
* **Word Filter Settings Drawer/Modal:** Accessible from the top navigation bar so users can add or remove blocked words without leaving the main workspace.

```
+-------------------------------------------------------------------+
|  chotolist                                     [Filter Settings]  |
+---------------------------------+---------------------------------+
|  Chat                           |  Todo List                      |
|                                 |  [+ Add a task...         ] [+] |
|  [User] Remind me to buy milk   |                                 |
|         and call mom            |  [ ] Buy milk              [x]  |
|                                 |  [ ] Call mom              [x]  |
|  [Bot]  Got it! I've added      |  [✓] Finish Phase 1        [x]  |
|         those to your list.     |                                 |
|                                 |                                 |
|  [Type a message...     ] [Send]|                                 |
+---------------------------------+---------------------------------+
```

### User Experience (UX) Flows
* **Seamless Task Capture:** Users don't need special slash commands—typing natural sentences automatically populates the right-hand todo list as soon as the AI replies, accompanied by subtle visual feedback for newly added tasks.
* **Real-Time & Optimistic Updates:** Checking off, adding, or deleting todos updates the UI immediately while syncing with Spring Boot in the background.
* **Clear Feedback & Resilience:** Displays a typing/loading indicator while waiting for the LLM, input validation (preventing empty or oversized messages), and non-intrusive error banners if the AI service is temporarily unreachable.
* **Transparent Content Filtering:** Sanitized words (`***`) are reflected cleanly in the chat feed so users immediately see how the safety filter behaves.

## Folder Structure

```
ai-chat-todo/
├── frontend/          # Angular SPA
├── backend/           # Spring Boot REST API
├── ai-service/        # Node.js LLM Gateway
├── PROJECT_GUIDE.md   # Step-by-step development roadmap
└── README.md          # Project documentation
```

## Prerequisites

* **Java 17+** and Maven (or Gradle)
* **Node.js 20+** and npm
* **Angular CLI:** `npm install -g @angular/cli`
* **LLM API Key** (e.g., OpenAI or Anthropic)
* **Git** and **Postman** or `curl` for API testing

## Getting Started

### 1. Start the Node.js AI Service (`ai-service/`)

```bash
cd ai-service
npm install
```

Create a `.env` file in `ai-service/` (make sure `.env` is listed in `.gitignore`):

```env
PORT=3000
LLM_API_KEY=your_api_key_here
```

Start the service:

```bash
node index.js
```

### 2. Start the Spring Boot Backend (`backend/`)

```bash
cd backend
```

Ensure `application.properties` points to your Node AI service:

```properties
ai.service.url=http://localhost:3000
```

Run the Spring Boot application:

```bash
./mvnw spring-boot:run
```

### 3. Start the Angular Frontend (`frontend/`)

```bash
cd frontend
npm install
ng serve
```

Open your browser at `http://localhost:4200`.

## API Contract

### Node.js AI Service (`http://localhost:3000`)

| Method | Endpoint | Request Body | Response |
| :--- | :--- | :--- | :--- |
| `POST` | `/chat` | `{ "message": "string", "history": [{ "role": "user\|assistant", "content": "string" }] }` | `{ "reply": "string" }` |
| `POST` | `/extract-tasks` | `{ "message": "string" }` | `{ "tasks": [{ "title": "string", "dueDate": null }] }` |

### Spring Boot Core API (`http://localhost:8080`)

| Method | Endpoint | Request Body | Response |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/chat` | `{ "message": "string" }` | `{ "reply": "string", "newTodos": Todo[] }` |
| `GET` | `/api/todos` | — | `Todo[]` |
| `POST` | `/api/todos` | `{ "title": "string" }` | `Todo` |
| `PATCH` | `/api/todos/{id}` | `{ "done": boolean }` | `Todo` |
| `DELETE` | `/api/todos/{id}` | — | `204 No Content` |
| `GET` | `/api/filter-words` | — | `FilterWord[]` |
| `POST` | `/api/filter-words` | `{ "word": "string" }` | `FilterWord` |
| `DELETE` | `/api/filter-words/{id}` | — | `204 No Content` |

## Development Roadmap

* [ ] **Phase 1:** Node.js AI service (`POST /chat` with conversation history)
* [ ] **Phase 2:** Structured task extraction (`POST /extract-tasks` returning clean JSON)
* [ ] **Phase 3:** Spring Boot skeleton, JPA entities (`Todo`, `ChatMessage`), and Todo CRUD
* [ ] **Phase 4:** Word filter entity, endpoints, and regex sanitization service with unit tests
* [ ] **Phase 5:** End-to-end `POST /api/chat` orchestration pipeline between Spring Boot and Node.js
* [ ] **Phase 6:** Angular split-screen UI (Chat on left, Todo list on right) + Word Filter settings
* [ ] **Phase 7:** Polish (loading states, validation, PostgreSQL migration, Spring Security + JWT, Docker Compose)