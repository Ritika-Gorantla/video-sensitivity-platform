# API Documentation

Base URL: `http://localhost:4000/api`

## Auth

### `POST /auth/register`

Create a tenant or join an existing one.

Request body:

```json
{
  "fullName": "Ritika",
  "email": "ritika@example.com",
  "password": "secret123",
  "organizationName": "Acme Media",
  "organizationId": ""
}
```

### `POST /auth/login`

```json
{
  "organizationId": "acme-media-a1b2c3",
  "email": "ritika@example.com",
  "password": "secret123"
}
```

### `GET /auth/me`

Requires bearer token.

## Videos

### `POST /videos/upload`

Requires `editor` or `admin`.

`multipart/form-data` fields:

- `video`: file
- `title`
- `description`
- `category`

### `GET /videos`

Query params:

- `search`
- `processingState`
- `sensitivityStatus`
- `category`

### `GET /videos/:videoId`

Return single video details inside the tenant scope.

### `GET /videos/:videoId/stream`

Authenticated streaming endpoint with HTTP range request support.

Auth options:

- `Authorization: Bearer <token>`
- or `?token=<jwt>`

## Users

### `GET /users`

Requires `admin`.

### `PATCH /users/:userId/role`

Requires `admin`.

```json
{
  "role": "viewer"
}
```

## Socket Events

Connect to the backend Socket.IO server, then emit:

### `tenant:join`

Payload: tenant `organizationId`

Server emits:

### `video:updated`

Example payload:

```json
{
  "videoId": "abc123",
  "progress": 85,
  "processingState": "processing",
  "sensitivityStatus": "pending"
}
```

