# TypeScript Migration Status

## Current status

The JavaScript-to-TypeScript migration is temporarily paused while the project owner studies the frontend tooling introduced by the new project structure.

## Study topics

- Vite: development server, TypeScript entry points, CSS and asset handling, production builds, and GitHub Pages paths.
- ESLint: static code analysis, configuration, browser globals, rule scope, and the difference between linting and formatting.

The learning material is documented in the [Frontend Tooling learning cache](https://github.com/WMJD10/My-Programming-Journey-Frontend/tree/main/learning-cache/Frontend-Tooling).

## Completed before the pause

- Added the local TypeScript and Vite project setup.
- Added strict TypeScript project references.
- Added local ESLint and Prettier configuration.
- Moved static assets into the target `public/` and `src/` structure.
- Confirmed that type-checking, linting, and production build commands pass.

## Next migration step

After the study topics are understood, continue by converting `JS/api.js` into typed services, domain types, and utilities without changing the dashboard behavior.

No new framework or backend technology is part of this migration. The project remains within HTML, CSS, JavaScript, TypeScript, and Git/GitHub.
