# Select Player

Select Player is a touch companion app for board games. Players place fingers on the screen, each finger gets a colored circle, and the app randomly picks one first player after a short countdown.

This project is used to explore agentic development and is as such mostly "vibe coded" and thus may have quality issues.

## Features

- Multi touch player detection with color coded circles
- Automatic countdown after no new fingers are added
- Random winner selection with clear visual focus
- Reset when all fingers leave the screen
- PWA support for installable, app like usage

## Tech Stack

- Vue 3 with Composition API and TypeScript
- Vite for development and builds
- Vitest for unit testing
- vite-plugin-pwa for PWA support

## Getting Started

1. Install prerequisites: Node.js 20.19 or newer, and npm.
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
4. Build for production: `npm run build`
5. Preview the production build locally: `npm run preview`

## Scripts

- `npm run dev` starts Vite dev server
- `npm run build` runs type check and production build
- `npm run build-only` runs Vite production build only
- `npm run type-check` runs vue-tsc
- `npm run test:unit` runs Vitest
- `npm run lint` runs Oxlint and ESLint fix tasks
- `npm run format` formats source files with oxfmt

## PWA Notes

- The app uses vite-plugin-pwa in generateSW mode
- Build output includes a web app manifest and service worker
- Installability can be checked in browser devtools under Application
- Offline support caches app shell and static assets

## Development Tips

- Use a real touch device for interaction testing
- Test with several fingers to validate timing and selection behavior
- After PWA changes, rebuild and hard refresh to avoid stale service worker caches
