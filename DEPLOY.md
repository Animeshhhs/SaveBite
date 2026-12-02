# Putting SaveBite online

There are two ways. Pick one.

| | Who runs it | Good for |
|---|---|---|
| **A. Neon + Render + Vercel** | Free cloud services | A site that stays online by itself |
| **B. Docker** | Your own laptop or server | Trying it out, or a server you manage |

The backend creates all its tables the first time it connects to an empty database. You never need to run any SQL.

## Before you start

- Make a **JWT secret**: a random value of 32 characters or more. In PowerShell:

  ```powershell
  -join ((1..48) | ForEach-Object { '{0:x}' -f (Get-Random -Maximum 16) })
  ```

- Choose an **admin email and password** (12 characters or more). The admin is created on first start only, so changing `ADMIN_PASSWORD` later does nothing.
- Keep `DEMO_DATA` **off**. It adds accounts that anyone can log in to. Choose once per database: one that was started with demo data will not start again without it.

The backend refuses to start until the JWT secret and admin password are set. If it stops, its log says which one is missing.

## A. Neon + Render + Vercel

Put the project on GitHub first. Check that no `.env` file is in the list of files being uploaded.

**1. Neon (database).** Create a project in the region closest to your backend. Open the connection details, turn connection pooling **off**, and note the host, database name, user and password.

**2. Render (backend).** New > Web Service > your repository. Set the root directory to `backend` and the language to Docker, then add these environment variables:

| Name | Value |
|---|---|
| `DB_URL` | `jdbc:postgresql://HOST/DATABASE?sslmode=require` (no user or password in it) |
| `DB_USERNAME` | from Neon |
| `DB_PASSWORD` | from Neon |
| `JWT_SECRET` | yours |
| `ADMIN_EMAIL` | yours |
| `ADMIN_PASSWORD` | yours |

Set the health check path to `/api/categories`. When it's live, open `https://YOUR-BACKEND.onrender.com/api/categories`. You should see a list of food categories.

**3. Vercel (website).** Import the same repository. Set the root directory to `frontend` and add:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://YOUR-BACKEND.onrender.com/api` (ends in `/api`) |

Add it before the first deploy. If you change it later, redeploy.

**4. Render again.** Add `CORS_ORIGINS` with your website address, such as `https://savebite.vercel.app`, with no slash at the end. Without it, the site loads but shows no bundles and nobody can log in.

## B. Docker

You need Docker Desktop, or Docker on a server.

1. Copy `.env.example` to `.env` and fill it in.
2. In the project folder, run:

   ```
   docker compose up -d --build
   ```

3. Open http://localhost:3000. The first build takes several minutes.

If it's reached from other computers, set `SITE_URL` and `API_URL` to the public addresses and run the same command again. Use HTTPS for a real site, through a reverse proxy or a tunnel.

### Keeping the database safe

Everything is stored in a Docker volume called `savebite_savebite-data`. It survives restarts, rebuilds and `docker compose down`.

**`docker compose down -v` deletes it for good.** So does removing the volume in Docker Desktop.

Back up:

```
docker compose exec db pg_dump -U savebite -Fc -f /tmp/backup.dump savebite
docker compose cp db:/tmp/backup.dump ./savebite-backup.dump
```

Restore, which replaces what is there now:

```
docker compose stop backend
docker compose cp ./savebite-backup.dump db:/tmp/backup.dump
docker compose exec db pg_restore -U savebite -d savebite --clean --if-exists /tmp/backup.dump
docker compose start backend
```

Backups contain people's details. Don't share them or put them on GitHub.

## Check it works

1. The home page opens and the map says nothing is listed yet. That's right for a new site.
2. Sign up as a seller with a city in the location, such as "Boring Road, Patna", and post a bundle with a photo.
3. The bundle appears on the map. Sign up as an organisation in a private window and reserve it.
4. Restart the backend. The bundle and both accounts are still there.
