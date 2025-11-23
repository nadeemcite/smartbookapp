# Repository Guidelines

## Project Structure & Module Organization
- Root contains entry points `index.ts` (Expo bootstrap) and `App.tsx` (main React Native component tree). Keep new screens/components in clearly named subfolders under the root (e.g., `components/`, `screens/`); assets live in `assets/`.
- Maintain colocated types/helpers alongside their consumers when they are feature-specific; move shared utilities to a `lib/` or `utils/` folder if reused by multiple screens.
- Keep static media organized by type (e.g., `assets/images/`, `assets/fonts/`), and reference via relative imports to enable Expo asset bundling.

## Build, Test, and Development Commands
- `npm start` or `npm run start`: Launch Expo dev server with interactive CLI.
- `npm run android` / `npm run ios` / `npm run web`: Start Expo targeting the chosen platform.
- Use Expo Go or simulators to verify platform-specific behavior before submitting changes.

## Coding Style & Naming Conventions
- Language: TypeScript + React Native. Use function components with hooks; avoid class components.
- Indentation: 2 spaces; keep imports sorted by library/local and remove unused ones.
- Naming: Components in `PascalCase` (e.g., `HomeScreen`), hooks/utilities in `camelCase`, constants in `SCREAMING_SNAKE_CASE`.
- Styling: Prefer StyleSheet objects over inline styles; extract shared styles to reusable files.
- Add brief inline comments only when logic is non-obvious; keep JSX readable with small, focused components.

## Testing Guidelines
- No test harness is configured yet. Prefer adding Jest + React Native Testing Library for new features; place tests alongside sources with `.test.tsx`.
- When adding tests, mirror component names and include key scenarios (render states, props, user interactions). Ensure mocks do not rely on native modules without shims.

## Commit & Pull Request Guidelines
- Commits: Use present-tense, concise messages (e.g., `Add login screen layout`, `Fix image scaling on web`). Group related changes per commit.
- Pull Requests: Include a short summary, screenshots or screen recordings for UI changes, steps to reproduce/fix, and any platform-specific notes. Link related issues if they exist.
- Run the relevant `npm run <platform>` command before opening a PR; confirm assets resolve correctly and there are no Metro errors.

## Security & Configuration Tips
- Do not commit secrets or service keys; use environment variables or Expo config for runtime values.
- Keep dependencies current; after upgrades, verify app bootstraps on all targets.*** End Patch
