# Polling (MERN, JavaScript)

Simple polling app (MongoDB + Express + React + Node) in **plain JavaScript**.

## Features

- **POST `/polls`**: create poll (question + options)
- **GET `/polls`**: list polls
- **GET `/polls/:id`**: poll details with vote counts
- **POST `/polls/:id/vote`**: vote on an option (**1 vote per IP per poll**)
- **Swagger**: `GET /docs` (and `GET /openapi.json`)

## Requirements

- Node.js (LTS recommended)
- MongoDB running locally or a MongoDB Atlas connection string

## Run backend

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Backend runs on `http://localhost:4000` by default.

## Run frontend

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Frontend runs on the Vite dev URL (usually `http://localhost:5173`).

## API payloads

### Create poll

`POST /polls`

```json
{
  "question": "Best JS framework?",
  "options": ["React", "Vue", "Svelte"]
}
```

### Vote

`POST /polls/:id/vote`

```json
{
  "optionIndex": 0
}
```
