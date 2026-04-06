# TodoApp Design Document

## 1. Purpose

TodoApp provides authenticated task management with a simple user experience:

- Register and login
- Track tasks
- Update task details/status
- View dashboard summary

## 2. System Overview

Architecture is split into two applications:

- Backend API (Spring Boot)
- Frontend SPA (React + Vite)

The frontend communicates with backend over HTTP using JWT bearer authentication.

## 3. Architecture

## 3.1 Backend

Core packages:

- config: security and application configuration
- controller: REST API endpoints
- entity: JPA entities (User, Task)
- repository: JPA repositories
- service: business logic
- security: JWT request filter
- util: JWT helper utilities

Security model:

- /auth/** is public
- all other endpoints require authentication
- JWT is parsed in a custom filter before UsernamePasswordAuthenticationFilter
- session management is stateless

Persistence model:

- User (id, username, password)
- Task (id, title, description, completed, user)
- Relationship: many tasks to one user

## 3.2 Frontend

Core modules:

- pages: Login, Register, Dashboard, Tasks
- api/api.js: Axios instance and interceptors
- utils/auth.js: token storage helpers
- utils/errors.js: API error normalization
- components/ProtectedRoute.jsx: route access control

Routing:

- public routes: /, /register
- protected routes: /dashboard, /tasks

State approach:

- Local component state with React hooks
- No global state library required at current scale

## 4. API Contract

## 4.1 Auth

POST /auth/register

Request body:

```json
{
  "username": "john",
  "password": "secret123"
}
```

Response:

- success message string

POST /auth/login

Request body:

```json
{
  "username": "john",
  "password": "secret123"
}
```

Response:

- JWT token string

## 4.2 Tasks

All endpoints require Authorization: Bearer <token>

GET /tasks

- Returns user-owned tasks

POST /tasks

Request body:

```json
{
  "title": "Write report",
  "description": "Monthly status",
  "completed": false
}
```

PUT /tasks/{id}

Request body:

```json
{
  "title": "Write report updated",
  "description": "Monthly status updated",
  "completed": true
}
```

DELETE /tasks/{id}

- Deletes task owned by authenticated user

## 5. Functional Flows

## 5.1 Login Flow

1. User submits credentials on /.
2. Frontend calls POST /auth/login.
3. Backend validates and returns JWT.
4. Frontend stores token and navigates to /dashboard.

## 5.2 Dashboard Flow

1. Frontend calls GET /tasks.
2. Computes summary metrics:
   - total
   - completed
   - pending
   - completion rate
3. Displays recent tasks and progress bar.

## 5.3 Task Management Flow

1. Create task via POST /tasks.
2. Edit task via PUT /tasks/{id}.
3. Toggle completion via PUT /tasks/{id}.
4. Delete task via DELETE /tasks/{id}.
5. Refresh task list after each mutation.

## 6. Error Handling

Backend:

- Business checks enforce ownership and existence.
- JWT parsing failures clear security context.

Frontend:

- API errors normalized to strings with utils/errors.js.
- User-friendly error banners shown on pages.

## 7. Security Considerations

- Passwords are hashed before persistence.
- JWT protects API routes.
- Stateless auth avoids server session storage.

Current limitations:

- JWT secret is currently hardcoded and should move to environment/config.
- Token revocation/refresh strategy is not implemented.

## 8. Performance and Scalability

- Current architecture is suitable for small to medium workload.
- Can scale backend horizontally due to stateless auth.
- Database performance may require indexing as data grows.

## 9. Future Enhancements

- Move JWT secret to externalized config
- Add refresh tokens
- Add pagination/filtering/sorting for tasks
- Add role-based access control
- Add OpenAPI/Swagger documentation
- Add CI pipeline with lint/test/build gates
- Add observability (structured logs, metrics)

## 10. Deployment Notes

Backend:

- Maven build artifact and Spring Boot runtime

Frontend:

- Vite static build served via CDN or web server

Environment variables to consider:

- backend URL for frontend (VITE_API_BASE_URL)
- JWT secret
- database connection settings
