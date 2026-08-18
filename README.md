# Northline Roof Estimator — Wantace SDE Intern Task

A config-driven roof estimate engine built as a React/Vite + Express + MongoDB monorepo.

## What is implemented

- Public mobile-friendly multi-step roof estimator.
- Every estimator question, label, option and pricing input is delivered by the API from MongoDB.
- Server-side calculation only.
- Lead capture with the answers and exact configuration version used for the estimate.
- Owner login with JWT authentication.
- Owner panel for activating/deactivating questions, editing labels/options/rates/multipliers and estimate modifiers.
- Immutable configuration versions. Publishing creates a new version rather than mutating the version a homeowner may already be using.
- Historical seed leads from the task brief.
- Required `DECISIONS.md` and `AI_LOG.md`.

## Architecture

```text
React/Vite
   |
   | REST /api
   v
Express API
   |---- JWT owner auth
   |---- calculation service
   |
   v
MongoDB
   |---- Config versions
   |---- Leads
   |---- Owner user
```

## Prerequisites

- Node.js 18.18+ (20 LTS recommended)
- MongoDB 6+ or a MongoDB Atlas database
- npm

## Local setup

### 1. Install

From the repository root:

```bash
npm install
npm run install:all
```

### 2. Backend environment

Copy `server/.env.example` to `server/.env` and set:

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/roof_estimator
JWT_SECRET=use-a-long-random-value
OWNER_USERNAME=admin
OWNER_PASSWORD=change-this-password
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Seed

```bash
npm run seed
```

The seed creates configuration version 3, the three historical leads from the brief, and the owner account.

### 4. Start both apps

```bash
npm run dev
```

- Estimator: http://localhost:5173
- Owner login: http://localhost:5173/owner/login
- API: http://localhost:4000/api/health

Use the username/password configured in `server/.env`.

## Production build

```bash
npm run build
npm start
```

For deployment, set the same server environment variables in the hosting provider. Build the client and deploy it as a static site; deploy the Express server separately. Set `VITE_API_URL` on the client to the deployed API base URL, for example `https://api.example.com/api`.

## API

### Public

`GET /api/config`

Returns the newest estimator configuration.

`POST /api/leads`

Body:

```json
{
  "configVersion": 3,
  "answers": {
    "roof_area": 2100,
    "material": "asphalt_arch",
    "pitch": "medium",
    "layers": "1",
    "stories": "2"
  },
  "contact": {
    "name": "Jane Doe",
    "phone": "+1-614-555-0100",
    "email": "jane@example.com"
  }
}
```

### Owner

`POST /api/auth/login`

Returns a JWT.

`GET /api/leads`

Requires `Authorization: Bearer <token>`.

`PUT /api/config`

Requires an owner JWT. Publishes the submitted configuration as the next version.

## Configuration safety

The public estimator receives a configuration version. On submission, the API loads that exact version before calculating. Therefore if an owner publishes version 4 while a homeowner is halfway through version 3, that homeowner still receives a calculation using version 3.

This also means old leads remain auditable against the exact pricing configuration that produced their estimate.

## Deployment checklist

1. Create MongoDB Atlas database.
2. Deploy `server` to Render/Railway/Fly/VPS.
3. Set backend environment variables.
4. Deploy `client` to Vercel/Netlify/etc.
5. Set `VITE_API_URL` to the deployed API.
6. Set `CLIENT_ORIGIN` on the server to the deployed frontend origin.
7. Run the seed once against the production database.
8. Verify `/api/health`, public estimator, owner login, config edit and lead creation.
9. Change the seed/default owner password immediately.

## Test flow

1. Open estimator.
2. Complete all active questions.
3. Enter contact information.
4. Submit and verify a server-calculated estimate.
5. Sign in to `/owner/login`.
6. Change a rate or label and publish.
7. Open a fresh estimator session and verify the new configuration appears without a frontend redeploy.
8. Verify the lead table contains the new lead and answers.

## Scope deliberately kept small

The optional stretch goals are not part of the core build. The design leaves room for version history UI, CSV export, webhook delivery, new-question creation and calculation tests after the mandatory flow is stable.
