# Nexus

Nexus is a MERN social application starter with a responsive React client and an Express/MongoDB API. The current implementation includes account registration and login, profile editing, a paginated feed, post creation, likes, comments, bookmarks, follows, and search for people, captions, and hashtags.

## Stack

- React, Vite, React Router, Axios, and Lucide
- Node.js, Express 5, Mongoose, Zod
- MongoDB
- HTTP-only JWT session cookie, bcrypt password hashing, Helmet, CORS, and rate limiting on authentication routes

## Run locally

Requirements: Node.js 20+ and a MongoDB instance.

1. Install dependencies from the repository root:

   ```sh
   npm install
   ```

2. Configure the API:

   ```sh
   cp server/.env.example server/.env
   ```

   Set `MONGODB_URI`, `JWT_SECRET` (at least 32 characters), and `CLIENT_ORIGIN`. The example points to a local MongoDB instance and the Vite development server.

3. Start the client and API:

   ```sh
   npm run dev
   ```

   The client is at <http://localhost:5173> and the API is at <http://localhost:4000>. Vite proxies `/api` requests to the API.

4. Create an account in the app. User and post data is persisted in MongoDB.

For production, set the same environment variables in the hosting provider, use HTTPS, use a long random `JWT_SECRET`, set `CLIENT_ORIGIN` to the exact deployed client origin, and run `npm run build` for the client and `npm start` for the API.

## GitHub Pages frontend preview

The workflow at `.github/workflows/pages.yml` builds and publishes the static client from the `main` branch. In the repository settings, enable **Pages → Build and deployment → GitHub Actions**. The site uses hash-based routes so profile and explore routes can be refreshed on Pages.

GitHub Pages cannot host the Express API or MongoDB. Until an API is deployed, the published page is a frontend preview and sign-in/social features are intentionally unavailable. To connect a deployed API, set the repository Actions variable `VITE_API_URL` to its API base URL (including `/api`) and configure that API's CORS and secure cookie settings for the Pages site origin. Cross-site cookie restrictions can prevent authentication on the default `github.io` domain; a custom domain and compatible API cookie setup may be needed for a fully working app.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port (defaults to `4000`) |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign seven-day session tokens; minimum 32 characters |
| `CLIENT_ORIGIN` | Yes | Exact allowed browser origin, such as `http://localhost:5173` |
| `NODE_ENV` | No | Set to `production` to enable secure cookies |

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/posts?page=1`, `POST /api/posts`, `GET /api/posts/:id`, `DELETE /api/posts/:id`
- `POST /api/posts/:id/like`, `POST /api/posts/:id/bookmark`
- `POST /api/posts/:id/comments`, `DELETE /api/posts/:id/comments/:commentId`
- `GET /api/posts/saved`
- `GET /api/users/:username`, `PUT /api/users/me`
- `POST /api/users/:username/follow`, `DELETE /api/users/:username/follow`
- `GET /api/users/:username/followers`, `GET /api/users/:username/following`, `GET /api/users/suggested`
- `GET /api/search/users?q=...`, `GET /api/search/posts?q=...`, `GET /api/search/hashtags?q=...`

Protected endpoints use the HTTP-only `nexus_session` cookie. Request bodies are validated and errors use a JSON `{ "error": "..." }` shape.

## Current scope and next steps

The social core is backed by MongoDB; it does not use a hardcoded feed. Media can currently be linked by URL, but secure file upload and managed media storage are not configured. Stories, reels, direct messaging, real-time notifications, account verification/password recovery, private accounts, reporting, and the admin dashboard remain future implementation phases. Do not treat this starter as a production deployment until those requirements and operational concerns (including automated tests, monitoring, and media security) are addressed.
