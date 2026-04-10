# Architecture Overview

## Backend

- Express API with modular route/controller/service separation
- Mongoose models for `User` and `Video`
- JWT-based auth middleware supporting bearer tokens and video stream token query access
- Multer-based upload handling into a temp folder, then tenant-specific storage folders
- Socket.IO server for tenant-scoped progress events
- Video processing service that simulates a multi-stage pipeline and persists progress updates
- HTTP range-based streaming endpoint for efficient playback

## Frontend

- React + Vite SPA
- Context-based auth state
- Route protection for authenticated screens
- Upload panel with client-side progress bar
- Filterable library and detail/player panel
- Socket subscription joined to the current tenant for live updates
- Admin-only role management panel

## Multi-Tenant Isolation

- Every `User` and `Video` document includes `organizationId`
- All read/write video queries are scoped to the authenticated tenant
- Non-admin video access is additionally restricted to the uploader or an assigned user list
- User management is restricted to users inside the same tenant
- Socket events are emitted to organisation-specific rooms

## Processing Pipeline

1. Upload and validate supported video format
2. Store file under `/backend/storage/<organizationId>/`
3. Create `Video` metadata record
4. Emit staged progress updates over Socket.IO
5. Run deterministic sensitivity heuristic
6. Mark video `ready` and expose range-based streaming

## Security Decisions

- JWT authentication on all protected API routes
- RBAC gates:
  - `viewer`: list and stream videos
  - `editor`: upload and manage video content
  - `admin`: full editor rights plus user role management
- Tenant-bound data access enforced at query level
- Upload type and size validation

## Future Extensions

- FFmpeg thumbnail generation and transcoding
- S3/Cloud storage adapter
- Refresh tokens and password reset flows
- Pagination and richer metadata extraction
- Moderation review queues for flagged videos
