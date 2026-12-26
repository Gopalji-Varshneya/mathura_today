# Daily Bharat backend

The Express API in this repository is backed by PostgreSQL. It covers newsroom registration and approval, login, article submissions and editorial review, categories, and per-user notification read status.

## Local setup

1. Install PostgreSQL and create a database, for example:

   ```sql
   CREATE DATABASE daily_bharat;
   ```

2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string. Set `JWT_SECRET` to a random secret of at least 32 characters. Do not commit `.env`.
3. Install packages and create the tables:

   ```powershell
   npm install
   npm run db:migrate
   ```

4. Bootstrap the first administrator by temporarily setting `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PHONE`, and a strong `ADMIN_PASSWORD` in `.env`, then run:

   ```powershell
   npm run db:create-admin
   ```

   The bootstrap command refuses to create a second super-admin. Remove the four `ADMIN_*` values from `.env` after it succeeds.

5. Start the API:

   ```powershell
   npm run dev
   ```

   The API listens on port `3000` by default. Both `GET /api/health` and `GET /health` check the database connection.

For a hosted PostgreSQL service that requires TLS, set `PGSSL=true`. Set `FRONTEND_URL` to the frontend origin; multiple comma-separated origins are supported.

## API

All routes are under `/api`. Protected routes use `Authorization: Bearer <token>`. Login tokens expire after 8 hours, or 30 days when `rememberMe` is true.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Database connectivity |
| POST | `/auth/register/reporter` | Public | Submit a reporter application |
| POST | `/auth/register/editor` | Public | Submit an editor application |
| POST | `/auth/login` | Public | Login; pending/rejected applications return useful error codes |
| GET | `/auth/me` | Signed-in user | Get the current account |
| POST | `/auth/logout` | Signed-in user | Stateless logout; discard the client token |
| GET | `/users?role=&status=` | Super admin | List newsroom accounts |
| PATCH | `/users/:id/status` | Super admin | Approve, suspend as pending, or reject an account |
| GET | `/categories` | Public | List categories |
| POST | `/categories` | Super admin | Add a bilingual category |
| GET | `/articles` | Public / signed-in | List published articles publicly; newsroom users see role-scoped records |
| GET | `/articles/:id` | Public / signed-in | Fetch a visible article |
| POST | `/articles` | Reporter / editor | Create a draft or submit an article |
| PATCH | `/articles/:id` | Reporter / editor | Edit an owned draft/correction or an editor-managed article |
| POST | `/articles/:id/actions` | Editor / super admin | Use `take_review`, `request_corrections`, `reject`, `approve_review`, `forward`, `publish`, or `unpublish` |
| GET | `/notifications` | Signed-in user | List role/user notifications and read state |
| PATCH | `/notifications/:id/read` | Signed-in user | Mark one notification read |
| PATCH | `/notifications/read-all` | Signed-in user | Mark visible notifications read |

The article payload uses `headline`, `shortDescription`, `content`, `categoryId`, `state`, `city`, and optional `featuredImage`, `additionalImages`, `videoUrl`, and `sourceLinks`. Validation errors return `400`; protected workflow transitions are checked against both the user's role and the current article status.

## Frontend status

`Daily-bharat-main` is currently a separate Vite/React app and still uses its browser `localStorage` demo provider and mock public articles. This backend is implemented and ready to run, but the frontend has not yet been switched to call it. Set the frontend's API base URL to `http://localhost:3000/api` and replace the demo provider with asynchronous API calls before expecting the UI to persist to PostgreSQL. No demo passwords or user/article fixtures are seeded by the backend.
