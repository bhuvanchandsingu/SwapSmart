# Swap Smart

A responsive campus exchange interface for sharing useful things through item-for-item swaps.

**Stack:** React, TypeScript, Vite, CSS, and Lucide icons. This is a standalone frontend with working browser-local workflows.

## Features

- Marketplace with eight original local SVG product illustrations and a campus-themed hero.
- Search, category selection, campus and condition filters, sorting, and pagination.
- Saved finds stored separately for each sample student.
- Create, edit, and archive listings with item condition, desired exchange, and description.
- Optional JPG, PNG, or WebP photo preview and browser-local storage, with a 1 MB limit.
- Item detail dialogs and requests that offer one of the current student’s available items.
- Incoming and outgoing requests with acceptance, decline, cancellation, and status filters.
- Accepted swaps reserve both items and close conflicting pending requests.
- Handover requires confirmation from both students before either item is marked swapped.
- Swap conversations, sample student switching, editable campus profiles, and JSON export.
- Local persistence, form validation, meaningful empty states, and responsive navigation.

## Quick preview with Python

The ZIP includes a tested production build in `dist/`. You can view it without installing Node dependencies. From this project folder:

```powershell
py -m http.server 8002 --directory dist
```

Open **http://localhost:8002**. On Windows, `START_PREVIEW.bat` runs the same command. On macOS/Linux, use `python3` instead of `py`.

Python only serves the static preview. The application source is React and TypeScript. Open the preview over HTTP rather than double-clicking `index.html`.

## Develop the source

Use Node.js 22.12 or newer. In this folder:

```bash
npm ci
npm run dev
```

Open the address Vite prints. To verify and build:

```bash
npm test
npm run build
npm run preview
```

## Try the complete workflow

1. Start as Alex Chen and browse campus items.
2. Open My listings to create a listing, choose an illustration or local photo, and save it.
3. Browse another student’s item, choose Offer a swap, and select one of your available items.
4. Open Swap requests to review incoming and outgoing requests.
5. The sample has an incoming bike-for-monitor request from Maya Patel. Accept it.
6. Confirm the handover as Alex. The swap stays accepted until the other student confirms.
7. Switch Preview student to Maya Patel, open Swap requests → Outgoing, and confirm handover.
8. The request becomes completed and both items leave the available catalog.
9. Use Messages to coordinate a meeting, or My profile to export/reset the workspace.

## Source structure

```text
src/
  App.tsx       Pages, navigation, forms, and interface interactions
  domain.ts     Types, seed data, and workflow rules
  ui.tsx        Reusable interface components and persistence helpers
  styles.css    Responsive visual system and project-specific styles
  main.tsx      React entry point
tests/
  domain.test.ts
public/         Static assets where used
dist/           Included compiled preview; recreated by npm run build
docs/
  PROJECT_ORIGIN.md
  VALIDATION.md
```

`domain.ts` keeps the important rules separately testable. `useStore()` in `ui.tsx` saves state to localStorage and reports storage failures. Hash-based navigation works on a static host without a server rewrite rule.

## Data and demo scope

All initial people, jobs/items, messages, and events are fictional sample data. Updates remain in the current browser and origin. Preview role/student switching is a demonstration tool, not authentication. No backend API, shared database, real-time synchronization, external identity verification, email delivery, or Python business logic is included. Uploading the source to GitHub does not automatically create a live hosted app.

The project provides real frontend state changes rather than remote services. A backend can later replace the local state adapter without redesigning the screens. Browser storage is limited; photo-heavy workspaces may reach the browser quota, in which case a visible warning explains that the latest changes were not persisted.

Fonts optionally load DM Sans and Manrope from Google Fonts. System-font fallbacks keep the interface usable offline. Icons are supplied by `lucide-react`; marketplace product illustrations, where present, are local SVG source assets.

## Project origin and authorship

See [PROJECT_ORIGIN.md](docs/PROJECT_ORIGIN.md). This code was prepared with Codex assistance. Record your own changes and use the actual implementation dates when presenting the project.

## GitHub

Suggested repository: `swapsmart-frontend`. The included GitHub Actions workflow runs the tests and production build on pushes and pull requests.
