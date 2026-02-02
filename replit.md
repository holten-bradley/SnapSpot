# SnapSpot - On-Demand Photography Platform

## Overview

SnapSpot is a location-based mobile-first web application that connects clients with nearby photographers for candid photo sessions. Clients can request photographers based on their current location, and photographers can view and accept nearby requests. The app includes real-time messaging between matched clients and photographers, with location tracking and status polling for live updates.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state, with polling for real-time updates
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Maps**: Leaflet with react-leaflet for interactive map displays
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **HTTP Server**: Node.js built-in http module wrapping Express
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod validation schemas
- **Authentication**: Replit Auth integration using OpenID Connect with Passport.js
- **Session Management**: Express sessions stored in PostgreSQL via connect-pg-simple

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` for shared types, `shared/models/auth.ts` for auth tables
- **Key Tables**: 
  - `users` and `sessions` (required for Replit Auth)
  - `profiles` (extended user data with role, location, availability)
  - `requests` (photography session requests with status tracking)
  - `messages` (chat messages between client and photographer)
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization

### API Structure
- Authentication routes handled by Replit Auth integration (`/api/login`, `/api/logout`, `/api/auth/user`)
- Profile management (`/api/profile`, `/api/profile/location`)
- Request management (`/api/requests`, `/api/requests/:id`)
- Messaging (`/api/requests/:requestId/messages`)
- Location-based queries for finding nearby photographers and pending requests

### Real-Time Updates
- Polling-based approach using React Query's `refetchInterval`
- Location updates via browser Geolocation API with watch position
- Message polling at 2-second intervals, request status polling at 3-5 second intervals

## External Dependencies

### Core Services
- **PostgreSQL Database**: Required for data persistence (DATABASE_URL environment variable)
- **Replit Auth**: OpenID Connect authentication via Replit's identity provider (ISSUER_URL, REPL_ID, SESSION_SECRET)

### Key NPM Packages
- **drizzle-orm/drizzle-kit**: Database ORM and migration tooling
- **express/express-session**: Web server and session handling
- **passport/openid-client**: Authentication middleware
- **@tanstack/react-query**: Data fetching and caching
- **react-leaflet/leaflet**: Map rendering
- **zod/drizzle-zod**: Schema validation
- **date-fns**: Date formatting utilities

### Build Tools
- **Vite**: Frontend development server and bundler
- **esbuild**: Server-side bundling for production
- **tsx**: TypeScript execution for development