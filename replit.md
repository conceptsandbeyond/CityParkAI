# SpotCheck - Smart Parking Application

## Overview

SpotCheck is a modern parking spot booking application that helps users find, reserve, and pay for parking spaces. The application features a mobile-first design with AI-powered dynamic pricing, real-time availability tracking, and an intuitive map-based interface for discovering nearby parking spots.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for client-side routing
- **Mobile-First Design**: Optimized for mobile devices with responsive layouts

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful endpoints for parking spots, reservations, and pricing
- **Development Setup**: Hot module replacement with Vite middleware integration

### Data Storage Solutions
- **Primary Database**: PostgreSQL configured through Drizzle
- **Schema Management**: Centralized schema definitions in shared directory
- **Data Models**: Users, parking spots, reservations, and pricing history tables
- **Validation**: Zod schemas for runtime type validation

### Core Features
- **Spot Discovery**: Map-based interface for finding available parking spots
- **Dynamic Pricing**: AI-powered pricing that adjusts based on demand factors
- **Reservation System**: Time-based booking with payment processing
- **User Management**: Account creation and authentication workflows
- **Real-time Updates**: Live price updates and availability tracking

### Development Tools
- **Type Safety**: Full TypeScript coverage across client, server, and shared code
- **Code Quality**: ESLint and TypeScript compiler checks
- **Build Process**: Separate client and server build pipelines
- **Development Server**: Integrated Vite dev server with Express backend

## External Dependencies

### Database Services
- **Neon Database**: PostgreSQL hosting with serverless architecture
- **Connection**: @neondatabase/serverless for database connectivity

### UI and Styling
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Lucide Icons**: Icon library for consistent visual elements

### Development and Build Tools
- **Vite**: Frontend tooling for development and production builds
- **ESBuild**: Fast JavaScript bundler for server-side code
- **PostCSS**: CSS processing for Tailwind integration

### Form and Validation
- **React Hook Form**: Form state management with validation
- **Zod**: Schema validation for TypeScript
- **@hookform/resolvers**: Integration between React Hook Form and Zod

### State Management
- **TanStack Query**: Server state management with caching and synchronization
- **Wouter**: Lightweight client-side routing solution

### Utilities
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional className utility
- **class-variance-authority**: Utility for managing component variants