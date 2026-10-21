# Tanvi Khandre Portfolio

This static HTML/CSS/JavaScript portfolio uses Vercel serverless API routes and Neon PostgreSQL for editable website content. No always-on application server is required.

## Admin features

Visit `/admin` and sign in with `ADMIN_PASSWORD` to manage the portfolio content document:

- Profile, headlines, photos, about text, contact details, social links, and resume link
- Skills and Font Awesome icon classes
- Education, projects, experience, and certifications

The admin uses regular text fields and visual add/edit/delete cards, not a JSON editor. Drag collection cards by the handle to reorder them; the updated order is saved and reflected on the portfolio. Reordering is also available with the handle's up/down arrow keys. Add images by choosing a JPG, PNG, or WebP file up to 3 MB from your computer or by pasting an image URL. Uploaded image bytes and portfolio content are stored in Neon PostgreSQL.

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

   Generate a signing secret with:

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
   ```

3. Start the site:

   ```sh
   npm run dev
   ```

4. Open `http://localhost:3000`; the admin page is at `http://localhost:3000/admin`.

The local development server reads `.env` automatically and serves the site and API routes at port 3000. Uploaded images are stored in Neon and served through `/api/image`; no separate file-storage service or local upload folder is used. Neon storage and transfer limits apply to uploaded images, so use compressed images and keep each file within the 3 MB limit. Images uploaded with an older local-only version are not copied automatically; upload those files again from the admin page. Press `Ctrl+C` in the terminal to stop the local server.

The Neon table and initial content row are created on first API use. Starter content lives in `lib/default-content.js`. Existing saved database content is never overwritten by starter content. If the database is not configured, public pages show their existing static HTML; admin login reports the missing configuration.

## Deploy to Vercel

1. Push this project to GitHub, GitLab, or Bitbucket and import it into Vercel.
2. Select the project root as the **Root Directory**. `vercel.json` runs `npm run build` and publishes `dist/`; Vercel deploys the serverless API routes from `api/` alongside the static files.
3. Add `DATABASE_URL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` under **Project → Settings → Environment Variables** in Vercel. Add them to each environment you use (Production, Preview, and Development) as appropriate. A local `.env` file is not uploaded by deployment.
4. Redeploy after adding or changing environment variables.
5. Open `https://<your-vercel-domain>/admin` and sign in.

Do not publish the repository root as a generic static-only site on another provider: the admin and Neon APIs require a serverless Node.js runtime. The `vercel.json` configuration and `api/` directory provide those routes on Vercel.

## Routes and security

- `/admin` — password-protected admin page, marked `noindex`
- `/api/content` — public read-only portfolio data
- `/api/image?id=<uuid>` — public image delivery from Neon PostgreSQL
- `/api/upload` — authenticated image upload into Neon PostgreSQL
- `/api/admin` — same-origin login, session, read, update, and logout API

Admin sessions use an HMAC signature and expire after 12 hours. The session cookie is `HttpOnly`, `SameSite=Strict`, and `Secure` on HTTPS. Content updates and image uploads require an authenticated session and same-origin request. Credentials are server-side environment variables only; never add them to frontend files or commit `.env`. Check the Vercel function logs if a deployed API request fails.

## Validation

```sh
npm run check
npm run build
```
