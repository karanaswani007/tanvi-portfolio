# Tanvi Khandre Portfolio

This static HTML/CSS/JavaScript portfolio uses Vercel serverless API routes and Neon PostgreSQL for editable website content. No always-on application server is required.

## Admin features

Visit `/admin` and sign in with `ADMIN_PASSWORD` to manage the portfolio content document:

- Profile, headlines, photos, about text, contact details, social links, and resume link
- Skills and Font Awesome icon classes
- Education, projects, experience, and certifications

The admin uses regular text fields and visual add/edit/delete cards, not a JSON editor. Drag collection cards by the handle to reorder them; the updated order is saved and reflected on the portfolio. Reordering is also available with the handle's up/down arrow keys. Add images by choosing a file from your computer or pasting an image URL. Changes are stored in Neon and used by the homepage, projects page, and certifications page.

## Local setup

Requirements: Node.js 22 and npm.

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and set:
   - `DATABASE_URL`: the pooled Neon PostgreSQL connection string with SSL enabled (`sslmode=require`)
   - `ADMIN_PASSWORD`: your private admin password (at least 8 characters; 12+ recommended)
   - `SESSION_SECRET`: a random secret of at least 32 characters
   - `BLOB_READ_WRITE_TOKEN`: optional for local uploads; add a Vercel Blob read/write token for persistent image uploads on Vercel

   Generate a signing secret with:

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
   ```

3. Start the site:

   ```sh
   npm run dev
   ```

4. Open `http://localhost:3000`; the admin page is at `http://localhost:3000/admin`.

The local development server reads `.env` automatically and serves the site and API routes at port 3000. Uploaded images are saved under `assets/uploads/` locally. On Vercel, add a Blob store and set `BLOB_READ_WRITE_TOKEN`; serverless filesystems are temporary, so Vercel image uploads require Blob storage. The public website and admin show image upload errors if persistent storage is not configured. Press `Ctrl+C` in the terminal to stop the local server.

The Neon table and initial content row are created on first API use. Starter content lives in `lib/default-content.js`. Existing saved database content is never overwritten by starter content. If the database is not configured, public pages show their existing static HTML; admin login reports the missing configuration.

## Deploy to Vercel

1. Push this project to GitHub, GitLab, or Bitbucket and import it into Vercel.
2. Select the project root as the **Root Directory**. `vercel.json` runs `npm run build` and publishes `dist/`; Vercel deploys the serverless API routes from `api/` alongside the static files.
3. Create a Vercel Blob store and add `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, and `BLOB_READ_WRITE_TOKEN` under **Project → Settings → Environment Variables** in Vercel. Add them to each environment you use (Production, Preview, and Development) as appropriate. A local `.env` file is not uploaded by deployment.
4. Redeploy after adding or changing environment variables.
5. Open `https://<your-vercel-domain>/admin` and sign in.

Do not publish the repository root as a generic static-only site on another provider: the admin and Neon APIs require a serverless Node.js runtime. The `vercel.json` configuration and `api/` directory provide those routes on Vercel.

## Routes and security

- `/admin` — password-protected admin page, marked `noindex`
- `/api/content` — public read-only portfolio data
- `/api/admin` — same-origin login, session, read, update, and logout API

Admin sessions use an HMAC signature and expire after 12 hours. The session cookie is `HttpOnly`, `SameSite=Strict`, and `Secure` on HTTPS. Content updates and image uploads require an authenticated session and same-origin request. Credentials are server-side environment variables only; never add them to frontend files or commit `.env`. Check the Vercel function logs if a deployed API request fails.

## Validation

```sh
npm run check
npm run build
```
