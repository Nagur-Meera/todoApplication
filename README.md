# TodoApp

Full-stack task management application with JWT authentication.

## Tech Stack

- Backend: Spring Boot 4, Spring Security, Spring Data JPA, JWT (jjwt), MySQL/H2
- Frontend: React 19, Vite, React Router, Axios

## Features

- User registration and login
- JWT-based stateless authentication
- Protected task APIs (create/read/update/delete)
- Task status toggle and inline update
- Dashboard with summary stats and recent tasks

## Project Structure

- Backend: src/main/java/com/taskmanager/todoapp
- Backend config: src/main/resources/application.properties
- Frontend: todo-frontend/src

## API Endpoints

### Auth

- POST /auth/register
- POST /auth/login

### Tasks (Bearer token required)

- GET /tasks
- POST /tasks
- PUT /tasks/{id}
- DELETE /tasks/{id}

## Local Setup

## Prerequisites

- Java 17+
- Node.js 20+
- npm 10+

## 1. Start Backend

From project root:

```bash
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend default URL: http://localhost:8080

## 2. Start Frontend

From todo-frontend:

```bash
npm install
npm run dev
```

Frontend URL: http://localhost:5173

## 3. Build and Test

Backend test:

```bash
./mvnw test
```

Frontend lint/build:

```bash
npm run lint
npm run build
```

## Frontend Routes

- / -> Login
- /register -> Register
- /dashboard -> Protected dashboard
- /tasks -> Protected task management

## Authentication Flow

1. User logs in with username/password.
2. Backend returns JWT.
3. Frontend stores token in localStorage.
4. Axios adds Authorization: Bearer <token> to requests.
5. Protected routes and APIs require valid token.

## Notes

- CORS is enabled in backend configuration.
- Session policy is stateless.
- H2 is included as runtime dependency for local/testing convenience.

## Troubleshooting

- 401 Unauthorized on /tasks:
  - Login again to refresh token.
  - Ensure Authorization header is sent.
- 500 server error:
  - Check backend logs in terminal.
  - Verify database and entity mappings.
- Frontend route not loading:
  - Ensure frontend is running on port 5173.

## Documentation

- Design document: DESIGN.md
