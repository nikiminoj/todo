![CodeRabbit Pull Request Reviews](https://img.shields.io/coderabbit/prs/github/nikiminoj/todo?utm_source=oss&utm_medium=github&utm_campaign=nikiminoj%2Ftodo&labelColor=171717&color=FF570A&link=https%3A%2F%2Fcoderabbit.ai&label=CodeRabbit+Reviews)

# Todo Monorepo

A Turborepo monorepo with a NestJS backend and React frontend.

## Setup

From the repository root:

```bash
npm install
```

## Local development

Run both apps in parallel:

```bash
npm run dev
```

Run just the backend:

```bash
npm run start:backend
```

Run just the frontend:

```bash
npm run frontend:dev
```

## Tests

Run the backend test suite:

```bash
npm test
```

## Project layout

- `apps/backend` — NestJS backend with SQLite persistence
- `apps/frontend` — React + Vite frontend

## API Endpoints

- `POST /auth/register` - create a new user account
- `POST /auth/login` - authenticate and receive a JWT
- `GET /todos` - list all todos (requires auth)
- `POST /todos` - create a new todo (requires auth)
- `PATCH /todos/:id` - update a todo (requires auth)
- `DELETE /todos/:id` - remove a todo (requires auth)

The backend stores todos and users in `apps/backend/data/todos.sqlite`.
