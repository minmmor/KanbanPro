# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.
Full-stack Kanban Task Manager application in Portuguese (Brazilian).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: JWT (jsonwebtoken) + bcryptjs
- **Frontend**: React + Vite + Tailwind CSS v4 + shadcn/ui
- **Drag & Drop**: @hello-pangea/dnd
- **Forms**: react-hook-form + @hookform/resolvers
- **Date utilities**: date-fns
- **Icons**: lucide-react

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── kanban/             # React + Vite Kanban frontend
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Application Features

### Authentication
- User registration with nome, email, senha
- JWT token stored in localStorage as "kanban_token"
- Protected routes redirect to /login if unauthenticated
- Password hashing with bcryptjs

### Kanban Board (/kanban)
- 4 columns: Nova, Pendente, Em Andamento, Concluída
- Drag & drop between columns (optimistic UI update + PATCH /api/tarefas/:id/status)
- Real-time search filtering
- Task cards with title, truncated description, dates, status, "Em Atraso" badge

### Calendar View (/calendario)
- Monthly/weekly/daily views with navigation
- Tasks displayed as events on their dataPrevisao date
- Color coded: red=atrasada, green=concluída, blue/gray=others

### Task Modal
- Create or edit tasks
- Fields: titulo (max 20 chars with counter), descrição (max 1500 with counter), data início, data previsão (optional via checkbox), status dropdown
- Frontend + backend validation
- Confirmation dialog for delete

## API Endpoints

- `GET /api/auth/me` — Get current user
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `GET /api/tarefas` — List tasks (accepts ?q= search)
- `POST /api/tarefas` — Create task
- `GET /api/tarefas/:id` — Get task
- `PUT /api/tarefas/:id` — Update task
- `DELETE /api/tarefas/:id` — Delete task
- `PATCH /api/tarefas/:id/status` — Update status only

## Database Schema

### usuarios
- id, nome, email (unique), senha_hash, criado_em

### tarefas
- id, usuario_id (FK), titulo (max 20), descricao (max 1500), data_inicio, data_previsao, status (Nova|Pendente|Em Andamento|Concluída), criado_em, atualizado_em
- Constraint: data_previsao >= data_inicio
