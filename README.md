# Plantify Frontend

A web client for plant identification, health diagnosis, botanical AI assistance, and plant collection management. Built with React 18, TypeScript, Vite, and Tailwind CSS.

## Overview

Plantify enables users to identify plant species from photos, diagnose diseases, calculate watering schedules, interact with an AI botanist assistant, and track their personal plant collection.

All AI inference and heavy data processing operations are executed server-side via the backend API.

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4
- **State & Data Fetching**: TanStack React Query v5, Context API
- **HTTP Client**: Axios with JWT interceptors and refresh logic
- **Routing**: React Router v7
- **Authentication**: Custom backend authentication integrated with Supabase Client

## Project Structure

```text
platify_frontend/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx / index.tsx    # Application entry point
    ├── App.tsx                 # Root component with providers
    ├── AppRoutes.tsx           # Route declarations & auth guards
    ├── index.css               # Global styles & Tailwind imports
    ├── types.ts                # TypeScript interfaces and data models
    ├── api/                    # Centralized API service layer
    │   ├── client.ts           # Axios instance with interceptors
    │   ├── auth.api.ts         # Authentication API endpoints
    │   ├── plants.api.ts       # Plant scan, identify & SSE endpoints
    │   ├── scans.api.ts        # History & tools API endpoints
    │   ├── collection.api.ts   # Plant collection CRUD endpoints
    │   └── chat.api.ts         # AI Botanist assistant API endpoints
    ├── store/                  # Global state management
    │   └── useAuthStore.ts     # Authentication context provider
    ├── hooks/                  # Custom React hooks
    │   └── usePlantify.ts      # React Query mutation & query hooks
    ├── lib/                    # External library configurations
    │   └── supabase.ts         # Supabase client configuration
    └── components/             # Application UI components
        ├── HomeView.tsx        # Dashboard and main actions
        ├── CameraView.tsx      # Image capture and upload interface
        ├── AnalyzingView.tsx   # Real-time scan analysis progress (SSE)
        ├── PlantResult.tsx     # Scan result breakdown & care details
        ├── PlantDetailView.tsx # Plant detail page
        ├── CollectionView.tsx  # User saved plant collection
        ├── AssistantView.tsx   # AI Botanist chat assistant
        ├── ExploreView.tsx     # Plant database search & tools
        ├── CommunityView.tsx   # Gardening community feed
        ├── HistoryView.tsx     # Historical scan log
        ├── ProfileView.tsx     # User profile and settings
        ├── LoginView.tsx       # Auth authentication view
        └── BottomNav.tsx       # Primary navigation bar
```

## Environment Configuration

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_SUPABASE_URL=https://your-supabase-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

If `VITE_API_URL` is omitted, requests default to `/api/v1` and are proxied to `http://localhost:8000` during development via `vite.config.ts`.

## Getting Started

### Prerequisites

- Node.js 18.0.0 or higher
- npm 9.0.0 or higher

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Rohit7798-ai/platify_frontend.git
cd platify_frontend
```

2. Install dependencies:

```bash
npm install
```

### Development

Start the Vite development server:

```bash
npm run dev
```

The application will be accessible at `http://localhost:5173`.

### Production Build

Type-check and build the production bundle:

```bash
npx tsc --noEmit
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## API Communication & Authentication Flow

1. **Authentication Interceptor**: All outgoing HTTP requests automatically append the stored JWT access token (`Bearer <token>`) via `src/api/client.ts`.
2. **Token Refresh Mechanism**: If an API request returns HTTP 401 Unauthorized, the response interceptor automatically invokes `/auth/refresh` using the stored refresh token, updates credentials in `localStorage`, and retries the original request seamlessly.
3. **Real-time SSE Scanning**: Plant identification can stream real-time progress events over Server-Sent Events (SSE) via `plantsApi.scanStream` for live status feedback during scanning.
