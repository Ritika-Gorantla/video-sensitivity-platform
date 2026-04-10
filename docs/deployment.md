# Deployment Notes

## Option 1: Full Docker Demo Stack

From the repo root:

```bash
docker compose -f docker-compose.app.yml up --build
```

Services:

- Frontend: `http://localhost:8080`
- Backend: `http://localhost:4000`
- MongoDB: `mongodb://localhost:27017/video-platform`

## Option 2: Split Hosting

- Frontend: Vercel or Netlify
- Backend: Render, Railway, Fly.io, or Heroku-style Node host
- Database: MongoDB Atlas
- Storage: local for demo, S3-compatible storage for production

## Required Environment Variables

### Backend

- `PORT`
- `CLIENT_URL`
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `MAX_FILE_SIZE_MB`

### Frontend

- `VITE_API_URL`
- `VITE_SOCKET_URL`

## Recommended Submission Path

For assignment/demo purposes:

1. Use local Docker demo stack for recording the walkthrough.
2. Push the code to GitHub.
3. Deploy frontend and backend separately with MongoDB Atlas for a public URL.
4. Record a short demo showing:
   - registration/login
   - upload
   - live processing
   - sensitivity result
   - video playback
   - admin role changes
   - video assignment to a viewer
