# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run lint     # Run ESLint
npm start        # Start production server
```

No test framework is configured yet.

## Architecture

**Waitlisters** is a virtual queue management system for office hours. Students join digital queues, view their position and estimated wait times, and get notified when it's their turn. Instructors manage queues through a dashboard.

### Stack

- **Next.js 16** with the App Router (all pages use Server Components by default)
- **React 19**
- **TypeScript** (strict mode, path alias `@/*` → `./src/*`)
- **Tailwind CSS 4** via PostCSS
- **Prettier** with `prettier-plugin-tailwindcss` for class sorting

### Project layout

```
src/app/
  layout.tsx    # Root layout: Geist fonts, HTML shell, global metadata
  page.tsx      # Landing/marketing page (static, no backend wired yet)
  globals.css   # Tailwind base + CSS variables for light/dark theme
public/         # Static SVG assets
```

### Current state

The project is in early development (v0.1.0). The landing page is a static marketing page — login/register buttons, queue management, authentication, and the instructor dashboard are not yet implemented. Backend API routes are absent.

### Standards

When working with this codebase, prioritize readability over cleverness.
