# Task Manager - React TypeScript + FastAPI

A modern task management application with a TypeScript React frontend and FastAPI backend, fully containerized with Docker.
This project was built as a time-boxed exercise to demonstrate API design, frontend integration, and clear architectural tradeoffs rather than production completeness.

## Project Structure

```
task-manager-react/
├── backend/          # FastAPI backend
│   ├── app/          # Application package
│   │   ├── __init__.py
│   │   ├── main.py       # FastAPI app initialization & CORS
│   │   ├── store.py      # In-memory data store (tasks, users, activity logs)
│   │   ├── schemas.py    # Pydantic schemas
│   │   ├── auth.py       # Authentication logic
│   │   └── routes.py     # API route handlers
│   ├── main.py       # Root entry point
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/         # TypeScript React application
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   ├── TaskDetail.tsx
│   │   │   ├── TaskForm.tsx
│   │   │   ├── TaskItem.tsx
│   │   │   └── TaskList.tsx
│   │   ├── hooks/
│   │   │   └── useAuth.ts
│   │   └── utils/
│   │       └── api.ts
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

## Features

- ✅ User authentication with token-based login
- ✅ Create, read, update, and delete tasks
- ✅ Mark tasks as completed
- ✅ Task activity log tracking
- ✅ Task statistics (total, completed, pending)
- ✅ Paginated task list
- ✅ Task detail page with activity log
- ✅ TypeScript React frontend
- ✅ RESTful API with FastAPI
- ✅ Fully Dockerized for easy deployment
- ✅ Unit tests for `TaskForm` (Jest + React Testing Library)

## Quick Start with Docker

The easiest way to run the application is using Docker Compose:

```bash
docker-compose up --build
```

This will:
1. Build both backend and frontend Docker images
2. Start the backend server on port 3001
3. Start the frontend server on port 3000
4. Initialize in-memory data store with default user

**Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api

## Setup Instructions (Local Development)

### Prerequisites
- Python 3.11+
- Node.js 18+
- npm or yarn

### Backend Setup (FastAPI)

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Start FastAPI server:**
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 3001 --reload
   ```

   The API will be available at: `http://localhost:3001/api/`

### Frontend Setup (React TypeScript)

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set environment variable (optional):**
   Create a `.env` file with:
   ```
   REACT_APP_API_URL=http://localhost:3001/api
   ```

4. **Start React development server:**
   ```bash
   npm start
   ```

   The app will open at: `http://localhost:3000`

5. **Run frontend tests (optional):**
   ```bash
   npm test
   ```
   Use `npm test -- --watchAll=false` to run once, or `npm test -- --coverage` for coverage.

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login and get authentication token
  - Body: `{ "email": "user@example.com", "password": "password" }`
  - Returns: `{ "token": "...", "user_id": 1, "email": "..." }`

### Tasks
- `GET /api/tasks/` - List all tasks (paginated, requires authentication)
- `POST /api/tasks/` - Create a new task (requires authentication)
- `GET /api/tasks/{id}/` - Get task detail (requires authentication)
- `PUT /api/tasks/{id}/` - Update a task (requires authentication)
- `DELETE /api/tasks/{id}/` - Delete a task (requires authentication)
- `PUT /api/tasks/{id}/complete/` - Mark task as completed (requires authentication)
- `GET /api/tasks/stats/` - Get task statistics (requires authentication)
- `GET /api/tasks/{id}/activity/` - Get activity log for a task (requires authentication)

### Task Model
```json
{
  "id": 1,
  "title": "Task title",
  "description": "Optional description",
  "completed": false,
  "created_at": "2024-01-01T12:00:00Z",
  "updated_at": "2024-01-01T12:00:00Z"
}
```

## Usage

1. **Start the backend server** (port 3001)
2. **Start the frontend server** (port 3000)
3. Open `http://localhost:3000` in your browser
4. **Login** with default credentials: admin@example.com / admin123 (or any non-empty email/password)
5. Create, edit, delete, and track tasks!

**Note:** All data is stored in memory and will be lost when the server restarts.

## Frontend Features

### Login Page
- Email and password authentication
- Token-based session management
- Automatic redirect to task list on successful login

### Task List Page
- Paginated list of tasks
- Statistics dashboard showing total, completed, and pending tasks
- Create new tasks
- Quick actions: Edit, Complete, Delete
- Click on a task to view details

### Task Detail Page
- View full task information
- Edit task title
- Toggle completion status
- Delete task
- View complete activity log with timestamps

## Authentication

The application uses token-based authentication. When you login:
1. The frontend sends credentials to `/api/auth/login`
2. The backend returns a token
3. The token is stored in localStorage
4. All subsequent API requests include the token in the Authorization header
5. If authentication fails, users are redirected to the login page

## Development Notes

### Assumptions and Simplifications

To fit the time constraint, the following decisions were made intentionally:

- **In-memory data storage**: All data (tasks, users, activity logs) is stored in memory using Python dictionaries. Data is lost on server restart (intentional for this exercise). In production, this would be replaced with a persistent database (PostgreSQL, MongoDB, etc.).
- **Simple authentication**: Authentication is intentionally permissive to demonstrate authorization boundaries and request scoping rather than credential management. In production, this would use proper user management, password hashing, and JWT tokens.
- **Token-based authentication**: Uses a simple dummy token stored in memory with no expiration. In a production system, this would be replaced with short-lived JWTs and refresh tokens to enable stateless validation, expiration, and rotation.
- **Tasks are global**: Tasks are not scoped per user - all authenticated users see all tasks (would normally add `owner_id` foreign key)
- **No persistence layer**: No SQLAlchemy, ORM, or database sessions. All operations work directly on in-memory dictionaries.
- **Error handling**: Basic error handling with user-friendly messages
- **No password reset**: Login functionality only (can be extended)

Each of these choices has a clear upgrade path and is documented in the code.

### API Error Handling
- 400 Bad Request: Invalid input data
- 401 Unauthorized: Missing or invalid authentication token
- 404 Not Found: Task or resource not found
- 500 Server Error: Internal server error

Errors are displayed to users with appropriate messages. The frontend automatically redirects to login on 401 errors.

### Tests

#### Frontend unit tests (TaskForm)

Unit tests for `TaskForm` are implemented using **Jest** and **React Testing Library**. The test file lives next to the component:

```
frontend/src/components/
├── TaskForm.tsx
└── TaskForm.test.tsx
```

**Run tests:** From the `frontend` directory, run `npm test`. Use `npm test -- --watchAll=false` to run once, or `npm test -- --coverage` for coverage.

**What we test in TaskForm:**

| Area | Coverage |
|------|----------|
| **Create mode** (`task={null}`) | Renders "Create New Task" heading and "Create Task" button; empty inputs; no completed checkbox |
| **Update mode** (`task` provided) | Renders "Update Task" heading and "Update Task" button; pre-fills title, description, completed; shows completed checkbox |
| **Submit** | `onSubmit` called with `{ title, description?, completed }`; title and description are trimmed |
| **Validation** | Empty or whitespace-only title shows alert "Title is required!" and does not call `onSubmit` |
| **Cancel** | Cancel button calls `onCancel` |
| **Form elements** | Title/description labels, Cancel button, `task-form` class on form |

#### Additional tests (if given more time)

1. **Backend Tests**
   - Integration tests for authentication and protected endpoints
   - Task CRUD and completion workflow tests
   - Activity log tracking tests to ensure audit history correctness
   - Statistics endpoint tests to validate aggregation logic
   - Targeted unit tests for model behavior where business logic exists

2. **More Frontend Tests**
   - Component unit tests for Login, TaskList, TaskDetail
   - Integration tests for authentication flow and API interactions
   - Router/navigation tests for protected routes

3. **End-to-End (E2E) Tests**
   - Full user flows (login → create task → complete task → view activity)
   - Regression coverage for critical user journeys

### Improvements with 1 Extra Hour

1. **Security Enhancements:**
   - Implement password hashing using passlib (bcrypt/argon2)
   - Replace database-stored tokens with JWT tokens
   - Add user ownership to tasks (scope tasks per user)

2. **Database & Infrastructure:**
   - Move database initialization out of runtime (Alembic-style migrations)
   - Add proper database migration system

3. **Testing:**
   - Add basic integration tests for API endpoints
   - Add authentication flow tests
   - Add task CRUD operation tests

4. **Better Error Handling:**
   - More specific error messages
   - Retry logic for failed API calls
   - Offline detection and queue

5. **User Experience:**
   - Loading skeletons instead of plain "Loading..."
   - Optimistic UI updates
   - Toast notifications instead of alerts

6. **Code Quality:**
   - Add PropTypes/TypeScript strict mode checks
   - Extract reusable components
   - Add error boundaries

7. **Performance:**
   - Implement React.memo for list items
   - Add request caching
   - Optimize bundle size

## Troubleshooting

**Issue**: CORS errors in browser console
- **Solution**: Make sure FastAPI backend is running on port 3001 and CORS settings are correct

**Issue**: Authentication errors
- **Solution**: Use default credentials (admin@example.com / admin123) or any non-empty email/password. The backend uses in-memory authentication.

**Issue**: API requests failing
- **Solution**: Verify FastAPI server is running on port 3001 and check the API URL in the frontend

**Issue**: Module not found errors
- **Solution**: Run `npm install` in the frontend directory and `pip install -r requirements.txt` in the backend directory

**Issue**: Docker build fails
- **Solution**: Ensure Docker and Docker Compose are installed and running. Check that ports 3000 and 3001 are not in use.

**Issue**: Frontend can't connect to backend in Docker
- **Solution**: Ensure `REACT_APP_API_URL` is set correctly. In Docker, use `http://localhost:3001/api` for browser access.

## Production Considerations

For production deployment:
1. Replace in-memory storage with a persistent database (PostgreSQL, MongoDB, etc.)
2. Use environment variables for secret keys and configuration
3. Add proper logging and monitoring
4. Set up HTTPS
5. Configure proper CORS origins
6. Add rate limiting
7. Implement proper user management with password hashing (bcrypt/argon2)
8. Use JWT tokens with expiration and refresh tokens
9. Implement password reset functionality
10. Add database migrations (Alembic for SQL, or appropriate migration tool for NoSQL)
11. Add proper authentication and authorization (user-scoped tasks, role-based access)
