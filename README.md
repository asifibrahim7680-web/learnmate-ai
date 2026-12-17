# LearnMate AI

Learn Smarter. Understand Deeper. Achieve More.

Premium AI learning assistant frontend: React 18, Vite, TypeScript, Tailwind CSS, Lucide icons, Recharts.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Structure

```
src/
  App.tsx, main.tsx, index.css     routing, entry, design tokens (CSS variables)
  components/                      Layout (sidebar + top bar), Markdown renderer, shared UI
  lib/data.ts                      sample data for dashboard, analytics, history
  lib/mockAI.ts                    mock tutor / notes / quiz generators
  lib/app-context.tsx              theme + profile state (saved in localStorage)
  pages/                           Dashboard, Tutor, Notes, Quiz, Planner, History, Analytics, Settings
```

## Connecting a real AI

The app works offline with mock responses. To use a real model, replace the functions in
`src/lib/mockAI.ts` (`generateTutorReply`, `generateNotes`, `generateQuiz`) with calls to your backend.
Keep your API key on the server, never in the frontend.

## Notes

- Download PDF opens the browser print dialog; choose "Save as PDF".
- Planner tasks and goals, theme and profile persist in localStorage.
- Logout and password change are demo stubs until you add authentication.
