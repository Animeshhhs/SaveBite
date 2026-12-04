<p align="center">
  <img src="frontend/public/savebite-cookie-512.png" alt="SaveBite logo" width="160">
</p>

<h1 align="center">SaveBite</h1>

<p align="center">
  <em>Good food, going spare.</em><br>
  SaveBite connects food sellers in India with organisations that can use their surplus.
</p>

<p align="center">
  <img alt="Java 17" src="https://img.shields.io/badge/Java-17-orange">
  <img alt="Spring Boot 3.2" src="https://img.shields.io/badge/Spring%20Boot-3.2-6DB33F">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-black">
  <img alt="PostgreSQL 16" src="https://img.shields.io/badge/PostgreSQL-16-336791">
</p>

## Contents

- [What it does](#what-it-does)
- [Features](#features)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Run it locally](#run-it-locally)
- [Configuration](#configuration)
- [Demo accounts](#demo-accounts)
- [Tests](#tests)
- [Project structure](#project-structure)
- [API overview](#api-overview)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)

## What it does

Bakeries, canteens and grocers often have good food left at closing time. They list it on SaveBite as a discounted **bundle** with a pickup time. Shelters, community kitchens and other organisations find it, reserve it and collect it with a 6-digit claim code.

| Who | What they can do |
| --- | --- |
| **Visitor** | Explore the map of India, browse bundles, sign up |
| **Seller** | Post bundles with an optional photo, confirm collections, see analytics and demand forecasts, answer issues |
| **Organisation** | Search and reserve bundles, track reservations, earn streaks and badges, report issues |
| **Administrator** | Enable or disable accounts, remove bundles, review issues |

Prices are in rupees, pickup times use Indian conventions, and each bundle can be marked veg, egg or non-veg.

## Features

### Sellers

- Create and manage surplus food bundles with pickup windows.
- Add bundle details such as category, price, discount, food type, allergens and photos.
- Confirm collections by entering the organisation's claim code.
- View sales analytics, including sell-through rates, pricing effectiveness and popular categories.
- Review demand forecasts, model comparisons and quantity recommendations.
- Respond to issue reports from organisations.

### Organisations

- Browse bundles and search by name, city, category and food type.
- Reserve bundles for pickup and collect them with a claim code.
- Cancel active reservations and report quality or availability issues.
- Track rescued meals, estimated CO₂e savings and weekly rescue streaks.
- Earn badges for food rescue activity.

### Administrators

- Review platform statistics, users, bundles and issue reports.
- Enable or disable user accounts.
- Remove bundles when needed.

## Screenshots

> All records shown are demo data.

### Landing Page
![Landing page](docs/screenshots/landing.jpg)

### Seller – Demand Forecasting
![Seller Demand Forecasting](docs/screenshots/demand-forecasting.jpg)

### Organisation – Browse Bundles
![Organisation Browse Bundles](docs/screenshots/browse-bundles.jpg)

### Organisation – My Reservations
![Organisation My Reservations](docs/screenshots/my-reservations.jpg)

- **Landing page:** the site opens in orbit. Selecting the window flies down to Earth and lands on a map of India. Each circle shows how many bundles are left in that city, and the side panel filters them by food category.
- **Login:** sellers and organisations share one login page. Sellers tick "I am a seller".
- **Seller – Demand Forecasting:** plots past reservations and no-shows, and predicts demand for active bundles.
- **Seller – My Bundles:** lists every bundle with price, reserved quantity, pickup time and status. Sellers can close a bundle or add a photo.
- **Organisation – Dashboard:** summarises reservations, collections, the weekly streak and open issues.
- **Organisation – Browse Bundles:** search by name, city, category and food type.
- **Organisation – My Reservations:** upcoming pickups, cancellation and issue reporting.
- **Organisation – Achievements:** weekly streak, estimated impact and badges.

## How it works

### The parts

```mermaid
flowchart LR
    A["Browser<br/>Next.js and React"] -- "JSON + login token" --> B["Backend<br/>Spring Boot REST API"]
    B -- "JPA / Hibernate" --> C[("PostgreSQL")]
    D["Flyway"] -- "creates and upgrades tables" --> C
```

### From surplus food to pickup

1. **Posting.** A seller saves a bundle as a draft or makes it active. Photos are shrunk in the browser, then checked again by the server. Active bundles appear on the map and in Browse.
2. **Reserving.** An organisation reserves a bundle and a 6-digit claim code is shown once. A database trigger locks the bundle while it checks stock, so two organisations can't both take the last one. If none are left, the reservation is refused.
3. **Collecting.** The organisation shows its claim code and the seller enters it. Only a hash of the code and its last four digits are stored. Collecting updates the organisation's streak and badges.
4. **Cancelling.** If an organisation cancels, the bundle becomes available again.
5. **Missed pickups.** Every five minutes, a scheduled task marks uncollected reservations whose pickup time has passed as `NO_SHOW`.

### Login and security

- Passwords are stored as BCrypt hashes.
- Logging in returns a signed JWT that lasts 24 hours. The browser sends it with each request.
- The server loads the account on every request, so disabling an account takes effect at once.
- Administrator accounts can't be created from the sign-up page.

### Demand forecasting

Three models predict reservations from past demand:

| Model | How it predicts |
| --- | --- |
| Moving average | Average of the last four weeks |
| Seasonal naive | What happened on the same day of the week |
| Exponential moving average | Recent demand counts more, adjusted for day, weather, discount and trend |

The first 80% of the history is used as past data and the last 20% to measure each model's error. The model with the lowest mean absolute error is recommended.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Recharts, Zustand |
| Backend | Java 17, Spring Boot 3.2, Spring Web, Spring Security, Spring Data JPA, Bean Validation |
| Database | PostgreSQL 16, Flyway migrations |
| Login | JWT with seller, organisation and administrator roles |
| Tests | JUnit 5, Mockito, MockMvc, H2, Vitest, React Testing Library, jsdom |
| Tooling | Docker and Docker Compose, GitHub Actions, Maven, npm |

## Run it locally

### Prerequisites

For a local frontend and backend setup:

- Java 17
- Maven
- Node.js 20 or newer, and npm
- PostgreSQL

For the Docker Compose setup:

- Docker Desktop, or Docker Engine with Docker Compose

### Option 1: Docker Compose (full stack)

1. Copy `.env.example` to `.env` in the repository root.
2. Set the required values in `.env`:
   - `DB_PASSWORD`
   - `JWT_SECRET` (use a long random value)
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD` (at least 12 characters)
3. Start the application:

   ```bash
   docker compose up -d --build
   ```

4. Open the website at <http://localhost:3000>. The backend is at <http://localhost:8080>. The database is reachable only by the other Compose services.

To stop the services:

```bash
docker compose down
```

Database data is stored in a named volume, so it survives restarts and `docker compose down`. To also delete the database and its data:

```bash
docker compose down -v
```

### Option 2: Run the frontend and backend separately

**1. Create the database**

```sql
CREATE DATABASE savebite;
```

The tables are created when the backend first starts.

**2. Start the backend**

Maven doesn't read `.env` files, so set the values in the same terminal. Use your own PostgreSQL password.

Windows (PowerShell):

```powershell
cd backend
$env:DB_PASSWORD = "your-postgres-password"
$env:DEMO_DATA = "true"
mvn spring-boot:run
```

macOS or Linux:

```bash
cd backend
DB_PASSWORD=your-postgres-password DEMO_DATA=true mvn spring-boot:run
```

The backend runs on <http://localhost:8080>. Opening that address shows an error page, which is normal. To check it, open <http://localhost:8080/api/categories>.

**3. Start the frontend**

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:3000>.

### Windows shortcut

If JDK 17, Maven and PostgreSQL are unpacked in `%LOCALAPPDATA%\SaveBite-dev` and `backend/.env` is filled in, this starts the database and backend together:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\start-backend.ps1
```

Stop the database (your data is kept) with:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\stop-database.ps1
```

## Configuration

### Root `.env` (Docker Compose)

Use `.env.example` as the template.

| Variable | Purpose |
| --- | --- |
| `DB_PASSWORD` | Password for the PostgreSQL database |
| `JWT_SECRET` | Secret used to sign JWTs; use a long random value |
| `ADMIN_EMAIL` | Email for the administrator account created at startup |
| `ADMIN_PASSWORD` | Password for the administrator account (at least 12 characters) |
| `SITE_URL` | Website origin allowed by the backend; defaults to `http://localhost:3000` |
| `API_URL` | Backend URL used when building the frontend; defaults to `http://localhost:8080` |
| `DEMO_DATA` | Set to `true` to add demo accounts and bundles; keep disabled for a live site |

Changing `API_URL` requires rebuilding the frontend image.

### Backend environment

See `backend/.env.example` for the standalone backend settings.

| Setting | Default | Purpose |
| --- | --- | --- |
| `DB_URL` | `jdbc:postgresql://localhost:5432/savebite` | Database address |
| `DB_USERNAME` | `postgres` | Database user |
| `DB_PASSWORD` | `postgres` | Database password |
| `DEMO_DATA` | `false` | `true` adds demo accounts and bundles. Local use only |
| `JWT_SECRET` | none when `DEMO_DATA` is off | Signs login tokens; 32 characters or more |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | required when `DEMO_DATA` is off | Administrator account, created on first start |
| `CORS_ORIGINS` | `http://localhost:3000` | Address of the website |

The backend also supports `SERVER_PORT`, `PORT`, `JWT_EXPIRATION` and `FLYWAY_ENABLED`.

> Choose `DEMO_DATA` once per database. A database that was started with demo data won't start again without it.

### Frontend environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL for the backend API, including the `/api` path. Defaults to `http://localhost:8080/api` |

Example:

```
NEXT_PUBLIC_API_URL=https://api.example.com/api
```

## Demo accounts

These exist only when `DEMO_DATA=true`. The password for all of them is `password123`.

| Role | Email |
| --- | --- |
| Seller | `seller1@savebite.test` |
| Seller | `seller2@savebite.test` |
| Organisation | `orgadmin1@savebite.test` |
| Organisation | `consumer1@savebite.test` |

Try the whole flow: log in as an organisation, reserve a bundle from Magadh Bakery and note the claim code. Then log in as `seller1`, choose **Mark Collected** on the dashboard and enter the code.

## Tests

```bash
cd backend
mvn clean test
```

```bash
cd frontend
npx vitest run
```

The last full runs passed 151 backend tests and 212 frontend tests. On a slow computer, add `--testTimeout=30000` to the frontend command. Frontend tests and their Vitest setup live in `frontend/src/app/(testing)/`.

## Project structure

```
SaveBite/
├── backend/
│   ├── src/main/java/        Controllers, entities, repositories, services
│   ├── src/main/resources/   Settings, Flyway migrations, demo data
│   └── src/test/java/        Backend tests
├── frontend/
│   ├── public/               Logos and static assets
│   └── src/
│       ├── app/              Pages: (public), (seller), (org), (admin)
│       │   └── (testing)/    Frontend tests
│       ├── components/       Shared and feature UI components
│       ├── features/         Feature services and hooks
│       ├── lib/api/          API client and types
│       └── store/            Login and client-side state
├── docs/                     Project report and screenshots
├── scripts/                  Setup and start scripts
├── .github/workflows/        CI workflows
├── docker-compose.yml        Runs everything with Docker
├── DEPLOY.md                 Putting the site online
└── .env.example              Docker Compose environment template
```

## API overview

All paths start with `/api`. Most need a login token. These are the main ones.

| Area | Endpoints |
| --- | --- |
| Accounts | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Bundles | `GET /bundles`, `GET /bundles/{id}`, `POST /bundles`, `PUT /bundles/{id}`, `POST /bundles/{id}/activate`, `POST /bundles/{id}/close` |
| Photos | `GET`, `PUT` and `DELETE /bundles/{id}/photo` |
| Reservations | `POST /orders`, `GET /orders/org/{orgId}`, `GET /orders/seller/{sellerId}`, `POST /orders/{id}/collect`, `POST /orders/{id}/cancel` |
| Analytics | `GET /analytics/dashboard/{sellerId}`, also `sell-through`, `pricing`, `popular-windows`, `popular-categories`, `waste-avoided` |
| Forecasting | `GET /forecast/{sellerId}`, `POST /forecast/run/{sellerId}`, also `history`, `comparison`, `recommendations`, `metrics` |
| Achievements | `GET /gamification/streak/{orgId}`, `GET /gamification/stats/{orgId}`, `GET /gamification/badges/{orgId}` |
| Issues | `POST /issues`, `GET /issues/seller/{sellerId}`, `GET /issues/org/{orgId}`, `POST /issues/{id}/respond`, `POST /issues/{id}/resolve` |
| Administration | `GET /admin/stats`, `GET /admin/users`, `PUT /admin/users/{id}/enabled`, `DELETE /admin/bundles/{id}`, `GET /admin/issues` |

## Deployment

See [DEPLOY.md](DEPLOY.md) for the deployment guide. It describes:

- A hosted setup using Neon, Render and Vercel.
- A Docker Compose setup for a server you manage.

Do not commit `.env` files, database backups or production secrets.

## Known limitations

- **Fix before going online:** the server doesn't yet check who owns a reservation when it is created, collected or cancelled.
- Reservations show the original price, not the discounted one.
- Collecting a bundle updates streaks and badges, but not the meals and CO₂e totals, which come from demo data.
- Forecasts use stored history. New reservations aren't added to it automatically.
- Payment, delivery, email notifications and password recovery aren't included.
