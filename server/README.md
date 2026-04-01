# Community Issue Reporter Server

Express + PostgreSQL API for reporting local civic issues, grouping nearby reports into a single issue, and helping admins prioritize what to resolve first.

## Features

- JWT-based user authentication
- Geospatial issue lookup and duplicate detection with PostGIS
- Reports and upvotes that update an issue's priority score
- Admin-only issue management
- Authenticated image upload endpoint backed by Cloudinary

## Prerequisites

- Node.js 18+
- PostgreSQL with the PostGIS extension available

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template and fill in real values:

```bash
cp .env.example .env
```

3. Create the database and run the schema in [src/db/schema.sql](/C:/Users/abhir/OneDrive/Documents/New%20project%202/server/src/db/schema.sql).

4. Optionally seed an admin account:

```bash
npm run seed:admin
```

5. Start the server:

```bash
npm run dev
```

## Main API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/issues`
- `GET /api/issues/nearby?lat=...&lng=...`
- `GET /api/issues/:issueId`
- `POST /api/issues`
- `POST /api/issues/:issueId/reports`
- `POST /api/issues/:issueId/upvote`
- `GET /api/admin/issues`
- `PATCH /api/admin/issues/:issueId/status`
- `POST /api/uploads/image`

## Upload Endpoint

Send a `multipart/form-data` request to `POST /api/uploads/image` with:

- Header: `Authorization: Bearer <token>`
- File field: `image`

The server accepts `jpeg`, `png`, and `webp` files up to 5 MB and returns a hosted `imageUrl` that can be included when creating an issue or adding a report.
