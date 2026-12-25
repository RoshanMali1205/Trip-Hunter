# Buddy — Gemini India Trip Advisor

Floating chat assistant in the authenticated app shell. Persona: **Buddy**, a specialist for India destinations, seasons/weather windows, budgets, explanations, and day-by-day itineraries.

Planning knowledge for the team (seasons, budget bands, how to copy a plan into Trip Hunter) lives in [docs/buddy/india-trip-playbook.md](../buddy/india-trip-playbook.md). Cursor agents should use the project skill `.cursor/skills/buddy-india-trip-planner/SKILL.md`. The Gemini system prompt is `server/src/modules/advisor/buddy-persona.ts` — keep those three in sync when Buddy's voice or India scope changes.

## Setup

1. Create a key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Set **server-only** env (never put this in `public/env.js`):

```bash
GEMINI_API_KEY=your-key
# optional
GEMINI_MODEL=gemini-3.1-flash-lite
```

3. Local: add to `.env`, restart `npm run server:dev`.
4. Netlify: Site settings → Environment variables → `GEMINI_API_KEY` → redeploy.

## API

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/advisor` | Yes | Greeting, suggestions, `configured` flag |
| `POST` | `/api/v1/advisor/chat` | Yes | Body: `{ message, history?: [{ role, text }] }` |

Success chat payload:

```json
{ "success": true, "data": { "reply": "...", "model": "gemini-3.1-flash-lite" } }
```

Without `GEMINI_API_KEY`, chat returns `503` / `GEMINI_NOT_CONFIGURED`. The UI still opens and shows setup guidance.

## Notes

- Chat history sent to Gemini is normalized so turns alternate and **start with `user`** (the welcome “Buddy” bubble is not sent as history).
- If the preferred model is unavailable, the server tries `gemini-3.1-flash-lite` → `gemini-flash-lite-latest` → `gemini-flash-latest`.
- Failures now include Gemini’s error text in the message for easier debugging.

## Security

The Gemini key stays on the Express/Netlify function. The Angular client only calls `/api/v1/advisor/*` with the user’s Bearer token.
