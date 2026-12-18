# Website Generator

A full-stack AI website builder with a responsive workspace, prompt-based generation, sandboxed live preview, mobile preview, HTML export, and browser-local recovery of the last generated page.

## Run locally

1. Install Node.js 18 or newer.
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env` and add an OpenAI API key to `OPENAI_API_KEY`.
4. Run `npm start`.
5. Open `http://localhost:3000`.

The API key is used only by `server.js`. Never put it in `public/` or commit `.env` to GitHub.

## Deploy on Render

1. Push this folder to a GitHub repository named `website-generator-ai`.
2. In Render, create a **New Web Service** and connect that repository.
3. Render detects `render.yaml`; use `npm install` as the build command and `npm start` as the start command if prompted.
4. In the service's Environment settings, add `OPENAI_API_KEY` (keep it secret). `OPENAI_MODEL` defaults to `gpt-4.1-mini`.
5. Deploy. Render's health check uses `/api/health`.

The included `render.yaml` declares a free web-service plan where available. Provider availability and limits can change.

## Current MVP scope

- Prompt-to-HTML generation through the server-side OpenAI API.
- Live preview isolated in a sandboxed iframe.
- Desktop/mobile preview controls.
- Download or copy generated HTML.
- Last generated page remembered in the current browser using local storage.

Not included yet: user accounts, cloud-saved projects, team collaboration, custom-domain management, billing/subscriptions, or one-click publishing of each customer's generated site. The builder itself can be hosted on Render; customers can export generated HTML and host it separately.
