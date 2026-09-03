# Vercel deployment

The frontend is now deployable as a static Vercel site. `vercel.json` copies the existing `frontend ` directory into `dist` because the directory name contains a trailing space.

## Photo storage

The gallery is one page: `frontend /gallery.html`. Collections live in `frontend /gallery-data.js`, and each image is represented by a URL and caption. Adding a photo means adding one data entry, not creating another HTML page. The old detail pages can remain as compatibility URLs, but public project links now use the shared gallery.

For production photos, use a CDN or object storage such as Cloudinary, Cloudflare R2, or Vercel Blob. Do not store image binaries in a database.

## Inquiry storage

Vercel functions are stateless. The current `backend/data/inquiries.json` approach is suitable for local development or a persistent server disk, but it must not be the production store on Vercel. Use a persistent database such as Neon/Postgres, Vercel Postgres, or Supabase Database for inquiries. The admin page should read through a protected server API; it should never connect directly to the database.

Before deploying the inquiry API to Vercel, configure:

- `DATABASE_URL`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET`
- `CONTACT_EMAIL`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE`
- `SMTP_USER`
- `SMTP_PASSWORD`

The existing Express backend can continue running on Render while the static frontend is moved to Vercel. Moving the API too requires converting the routes to Vercel serverless functions and switching inquiry storage to a persistent database.
