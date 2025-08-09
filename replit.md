# Overview

This is a React-based falling game application built with Express.js backend and TypeScript. The application features a canvas-based game where players control a basket to catch falling objects, with good objects providing points and bad objects to avoid. The game includes configurable settings for game speed, play time, points to win, and falling speed.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom design system using CSS variables
- **State Management**: Zustand with subscribeWithSelector middleware for game state and audio management
- **UI Components**: Radix UI primitives with custom shadcn/ui components
- **Build Tool**: Vite with React plugin and runtime error overlay for development
- **Game Rendering**: HTML5 Canvas for game graphics and animations

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Module System**: ES modules with modern import/export syntax
- **Development**: tsx for TypeScript execution in development
- **Production Build**: esbuild for server bundling
- **Routing**: Centralized route registration system with /api prefix

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Development Storage**: In-memory storage implementation for development/testing
- **Local Storage**: Browser localStorage for game configuration persistence

## Game Engine
- **Core Logic**: Custom GameEngine class handling object spawning, collision detection, and game physics
- **Animation Loop**: RAF-based game loop with delta time calculations
- **Object Management**: Dynamic falling object creation with configurable difficulty scaling
- **Input Handling**: Mouse movement for basket control with canvas-relative positioning

## State Management Architecture
- **Game State**: Centralized game state with phase management (start/playing/paused/won/lost)
- **Audio State**: Separate audio management with mute/unmute controls
- **Configuration State**: Persistent game settings with localStorage integration
- **Reactive Updates**: Zustand subscriptions for component re-rendering

## Component Architecture
- **Game Components**: Modular game components (GameCanvas, GameUI, ConfigMenu)
- **UI System**: Consistent component library with variant-based styling
- **Layout**: Fullscreen canvas overlay with UI elements positioned absolutely
- **Responsive Design**: Mobile-friendly touch controls and responsive layouts

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless**: Neon Database PostgreSQL driver for serverless environments
- **drizzle-orm**: TypeScript ORM with PostgreSQL dialect
- **express**: Web application framework for Node.js
- **react**: UI library with React DOM
- **vite**: Frontend build tool and development server

## UI and Styling
- **@radix-ui/***: Complete set of accessible UI primitives (dialogs, buttons, sliders, etc.)
- **tailwindcss**: Utility-first CSS framework
- **@fontsource/inter**: Self-hosted Inter font family
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx**: Utility for constructing className strings

## State Management and Data Fetching
- **zustand**: Lightweight state management library
- **@tanstack/react-query**: Server state management and data fetching
- **react-hook-form**: Form state management and validation
- **drizzle-zod**: Zod schema validation integration with Drizzle

## Development Tools
- **typescript**: Static type checking
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay for Replit
- **tsx**: TypeScript execution for Node.js development
- **esbuild**: Fast JavaScript bundler for production builds

## Optional 3D Graphics Support
- **@react-three/fiber**: React renderer for Three.js
- **@react-three/drei**: Useful helpers for react-three-fiber
- **@react-three/postprocessing**: Post-processing effects for Three.js
- **vite-plugin-glsl**: GLSL shader support in Vite

## Additional Utilities
- **date-fns**: Date utility library
- **cmdk**: Command palette component
- **nanoid**: Unique ID generation
- **connect-pg-simple**: PostgreSQL session store for Express