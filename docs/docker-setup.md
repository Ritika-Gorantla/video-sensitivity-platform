# Docker Mongo Setup

## Prerequisite

Install Docker Desktop for Mac or Windows, or Docker Engine on Linux.

Verify installation:

```bash
docker --version
docker compose version
```

## Start MongoDB

From the project root:

```bash
docker compose up -d
```

This starts:

- MongoDB 7
- Port mapping `27017:27017`
- A persistent named volume called `mongo_data`

## Check container status

```bash
docker compose ps
```

## View Mongo logs

```bash
docker compose logs -f mongo
```

## Stop MongoDB

```bash
docker compose down
```

## Remove Mongo data volume

```bash
docker compose down -v
```

Use this only when you want to fully reset the local database.

## App startup after Mongo is running

In separate terminals:

```bash
npm run dev --workspace backend
```

```bash
npm run dev --workspace frontend
```

Then open `http://localhost:5173`.
