# CargoTrack

Simple container shipment dashboard with a server-side AI lookup endpoint.

## Local run

1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Create a `.env` file from `.env.example` and set `ANTHROPIC_API_KEY`.
4. Start the app with `npm start`.
5. Open `http://localhost:3000`.

## Deploy

This app is ready for static-plus-server deployment on Render, Railway, or Fly.io.

### Render

- Create a new Web Service.
- Connect this folder or repo.
- Build command: `npm install`
- Start command: `npm start`
- Add an environment variable named `ANTHROPIC_API_KEY`.

### Railway

- Create a new service from the repo.
- Set `ANTHROPIC_API_KEY` in the service variables.
- Use `npm start` as the start command if needed.

### Notes

- The dashboard UI is served from `index.html`.
- AI lookup goes through `/api/lookup`, so your Anthropic key stays on the server.
- If you want only you and your partner to use it, keep the app private and share the deployed URL directly.