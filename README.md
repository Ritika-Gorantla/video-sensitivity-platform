# Video Upload, Sensitivity Processing, and Streaming Platform

Full-stack assignment solution built with:

- Backend: Node.js, Express, MongoDB, Mongoose, Socket.IO
- Frontend: React, Vite, Axios, Socket.IO client
- Storage: local filesystem
- Streaming: HTTP range requests
- Access model: multi-tenant isolation plus RBAC (`viewer`, `editor`, `admin`)

## Features

- Secure registration and login with JWT authentication
- Multi-tenant user isolation by organisation ID with per-user video visibility rules
- Role-based permissions for view, upload, and user management
- Video upload with metadata, file validation, and progress indicators
- Real-time processing updates over Socket.IO
- FFprobe metadata extraction and FFmpeg streaming optimization when available, with deterministic fallback processing
- Filterable video library
- Browser playback using authenticated range-based streaming
- Admin user role management

## Monorepo Structure

```text
backend/   Express API, MongoDB models, sockets, upload/streaming pipeline
frontend/  React + Vite client application
docs/      Architecture, API notes, and usage documentation
```

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update `backend/.env`:

- `MONGODB_URI` to your MongoDB instance
- `JWT_SECRET` to a strong secret
- `CLIENT_URL` if your frontend runs somewhere other than `http://localhost:5173`

### 3. Start MongoDB with Docker

If you have Docker Desktop installed, start MongoDB with:

```bash
docker compose up -d
```

This starts MongoDB on `mongodb://127.0.0.1:27017/video-platform`, which matches [backend/.env](/Users/ritu/Documents/New%20project/backend/.env).

To stop it later:

```bash
docker compose down
```

To stop it and remove persisted database data:

```bash
docker compose down -v
```

### 4. Start the application

In one terminal:

```bash
npm run dev --workspace backend
```

In a second terminal:

```bash
npm run dev --workspace frontend
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:4000`

## Tenant + Role Model

- Register with an empty `organisation ID` and a filled `organisation name` to create a new tenant.
- The first user of a new tenant becomes `admin`.
- Register with an existing `organisation ID` to join that tenant.
- Joined users default to `editor`.
- Admins can change any tenant member’s role to `viewer`, `editor`, or `admin`.
- Admins can see all videos in their tenant. Non-admin users only see their own or assigned videos.

## Demo Workflow

1. Create a new organisation as admin.
2. Log in using the generated organisation ID.
3. Upload a video as `admin` or `editor`.
4. Watch progress update live on the dashboard.
5. Review the sensitivity classification.
6. Stream the processed video from the library.
7. As admin, adjust user roles in the management panel.

## Testing

### End-to-end local test with Docker Mongo

1. Install and open Docker Desktop.
2. From the repo root, run:

```bash
docker compose up -d
```

3. Start the backend:

```bash
npm run dev --workspace backend
```

4. Start the frontend in another terminal:

```bash
npm run dev --workspace frontend
```

5. Open `http://localhost:5173`.
6. Register a new tenant by leaving organisation ID blank.
7. Log in using the generated organisation ID.
8. Upload a `.mp4`, `.mov`, `.webm`, or `.mkv` file.
9. Watch upload and processing progress update live.
10. Open the uploaded video and confirm playback works once the video reaches `ready`.

Backend unit tests are included for the sensitivity classifier:

```bash
npm run test --workspace backend
```

## Notes and Assumptions

- The sensitivity analysis still uses a deterministic moderation heuristic, but the media pipeline now performs real FFprobe metadata extraction and FFmpeg optimization when those binaries are available.
- Local filesystem storage is used for simplicity and easy local evaluation.
- Local non-Docker runs require `ffmpeg` and `ffprobe` installed on your machine if you want full optimization behavior. Docker backend image includes FFmpeg.
- Deployment is documented, but not executed automatically from this environment.

See [Architecture](./docs/architecture.md), [API documentation](./docs/api.md), and [User guide](./docs/user-guide.md).

## Deployment-Ready Docker Setup

You can also run the full app stack with Docker:

```bash
docker compose -f docker-compose.app.yml up --build
```

This starts:

- MongoDB on `27017`
- Backend API on `http://localhost:4000`
- Frontend app on `http://localhost:8080`

To stop it:

```bash
docker compose -f docker-compose.app.yml down
```

To remove all Docker data for the stack:

```bash
docker compose -f docker-compose.app.yml down -v
```

This setup is intended for demo/submission readiness and can be adapted later for Render, Railway, Fly.io, or similar platforms.
