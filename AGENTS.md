# App guidance

This repository is a small Next.js 15 app using the App Router, React 19, and TypeScript.

- Keep page and shared UI code under `src/app`; the root layout and global styles live there.
- Use server components by default. Add client components only for browser state or event handling.
- Keep the app accessible: use semantic HTML, labeled controls, and visible focus states.
- Reuse the existing CSS variables and responsive styles in `src/app/globals.css` before adding new styling conventions.
- Run `npm run build` to check a production build when changing the app. There is no test or lint script configured yet.
