# ManufacturingOS

## Overview

ManufacturingOS is a comprehensive full-stack Manufacturing Management Web Application designed to streamline manufacturing operations. The system provides role-based access control for different user types (Admin, Manager, Operator, Inventory Manager) and manages the complete manufacturing workflow from order creation to completion. Key features include manufacturing order management, work order generation, inventory tracking, bill of materials management, and comprehensive reporting dashboards.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and better developer experience
- **Routing**: Wouter for lightweight client-side routing with protected routes based on authentication
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Authentication**: JWT-based authentication with token storage in localStorage
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript for consistent type safety across the stack
- **Authentication**: JWT tokens with bcrypt for password hashing
- **Database ORM**: Drizzle ORM for type-safe database operations and migrations
- **API Design**: RESTful endpoints with role-based access control middleware
- **Session Management**: Stateless JWT authentication without server-side sessions

### Database Design
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Core Tables**: 
  - Users with role-based permissions
  - Products with inventory tracking
  - Manufacturing Orders with status workflow
  - Work Orders linked to manufacturing orders
  - Work Centers for resource management
  - Bill of Materials for product composition
  - Stock Ledger for inventory movements
- **Relationships**: Proper foreign key relationships between entities with cascading behaviors

### Authentication & Authorization
- **Strategy**: JWT-based stateless authentication
- **Role System**: Four distinct roles (Admin, Manager, Operator, Inventory Manager)
- **Password Security**: Bcrypt hashing with salt rounds
- **Route Protection**: Frontend and backend route guards based on authentication status
- **Token Management**: Automatic token refresh and logout on expiration

### Component Architecture
- **Design System**: Consistent UI components using Shadcn/ui with custom theming
- **Layout System**: Main layout with header, sidebar navigation, and protected route wrapper
- **Form Handling**: React Hook Form with Zod validation schemas
- **State Patterns**: Server state via React Query, local state via React hooks
- **Error Handling**: Centralized error boundaries and toast notifications

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database with connection pooling
- **Authentication**: JWT token-based authentication (no external auth providers)
- **File Storage**: No external file storage currently implemented

### Frontend Libraries
- **UI Components**: Radix UI primitives for accessible component foundations
- **Styling**: Tailwind CSS for utility-first styling approach
- **Charts**: Recharts library for production analytics and reporting
- **Forms**: React Hook Form with Hookform resolvers for validation
- **Validation**: Zod for runtime type checking and schema validation

### Backend Dependencies
- **Database Driver**: @neondatabase/serverless for PostgreSQL connectivity
- **ORM**: Drizzle ORM for database operations and schema management
- **Security**: bcrypt for password hashing, jsonwebtoken for JWT handling
- **Development**: tsx for TypeScript execution, esbuild for production builds

### Development Tools
- **Build System**: Vite with React plugin for fast development experience
- **TypeScript**: Full-stack type safety with shared schema definitions
- **Code Quality**: TypeScript compiler for type checking
- **Replit Integration**: Specialized plugins for Replit development environment