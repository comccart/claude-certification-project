# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup          # First-time setup: install deps + Prisma generate + migrate
npm run dev            # Start dev server with Turbopack
npm run build          # Production build
npm run lint           # ESLint
npm run test           # Run all tests with Vitest
npm run db:reset       # Reset SQLite database
```

Run a single test file:
```bash
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx
```

## Environment

Copy `.env.example` to `.env` and optionally set `ANTHROPIC_API_KEY`. If the key is empty or missing, the app uses a `MockLanguageModel` that returns deterministic responses — useful for development without an API key.

## Architecture

**UIGen** is a Next.js 15 (App Router) app where users describe React components in a chat interface and Claude generates code with live preview.

### Three-Panel Layout (`src/app/main-content.tsx`)
- **Left (35%):** Chat — user messages to Claude, history persisted to DB for authenticated users
- **Right (65%):** Tabbed between **Preview** (live rendered component) and **Code** (Monaco editor + file tree)

### Core Data Flow
1. User sends message → `POST /api/chat` (`src/app/api/chat/route.ts`)
2. Claude responds with tool calls (`str_replace_editor`, `file_manager`) to generate/modify files
3. Tool execution updates the **VirtualFileSystem** (`src/lib/file-system.ts`) — an in-memory, serializable file store
4. `PreviewFrame` (`src/components/preview/PreviewFrame.tsx`) re-renders the component live
5. On save, the serialized VFS + messages are persisted to SQLite via Prisma

### Key Abstractions
- **VirtualFileSystem** (`src/lib/file-system.ts`) — all file operations happen in memory; no disk writes. Serializable to JSON for DB persistence.
- **AI Tools** (`src/lib/tools/`) — `str_replace_editor` handles text edits; `file_manager` handles file CRUD. These are the only way Claude modifies files.
- **Language Model selection** (`src/lib/provider.ts`) — returns real Claude or `MockLanguageModel` based on `ANTHROPIC_API_KEY`.
- **Contexts** (`src/lib/contexts/`) — `FileSystemContext` and `ChatContext` wire the VFS and chat state to the React tree.

### Auth
JWT sessions (via `jose`, 7-day expiry) stored in httpOnly cookies. Prisma-backed `User` model with bcrypt passwords. Unauthenticated users can still use the app — state is tracked via `src/lib/anon-work-tracker.ts` and prompted to save on sign-up.

### Database
SQLite via Prisma. Two models: `User` and `Project`. Projects store serialized messages and VFS state as JSON blobs. Schema at `prisma/schema.prisma`.

### Testing
Vitest + React Testing Library with jsdom. Tests live alongside source in `__tests__/` subdirectories. Coverage includes chat components, editor components, VirtualFileSystem, contexts, and JSX transformer.
