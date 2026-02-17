# CampusShare Backend

## Run

1. Install dependencies:
   `npm install`
2. Copy env:
   `copy .env.example .env` (Windows) or `cp .env.example .env`
3. Start dev server:
   `npm run dev`

Server runs at `http://localhost:4000`.

## Main Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/users/me`
- `PUT /api/users/me`
- `POST /api/resources` (multipart form-data, `file` required)
- `GET /api/resources` (search/filter/sort query params)
- `GET /api/resources/:id`
- `PUT /api/resources/:id`
- `DELETE /api/resources/:id`
- `GET /api/resources/:id/download`
- `GET /api/resources/:id/reviews`
- `POST /api/resources/:id/reviews` (upsert one review per user)

## Search/Filter Query Params

- `query`
- `subject`
- `semester`
- `type`
- `branch`
- `yearBatch`
- `privacy` (`public` or `private`)
- `section` (`academic` or `social`)
- `sort` (`latest` | `highest-rated` | `most-popular`)
