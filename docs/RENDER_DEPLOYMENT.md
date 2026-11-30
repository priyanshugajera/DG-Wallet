# DG Wallet — Render deployment checklist

The project is deployed as two services from the same GitHub repository.

## Backend Web Service
- Repository: `priyanshugajera/DG-Wallet`
- Branch: `main`
- Root Directory: `backend`
- Runtime: Node
- Build: `npm install`
- Start: `npm start`

Environment:
- `NODE_ENV=production`
- `MONGODB_URI=<MongoDB Atlas connection string for dg_wallet>`
- `JWT_SECRET=<a unique random string of at least 32 characters>`
- `JWT_EXPIRES_IN=1d`
- `CLIENT_ORIGIN=https://<frontend-service>.onrender.com`
- `COOKIE_SECURE=true`

The service uses Render's `PORT` environment variable automatically. Test `/api/health`.

## Frontend Static Site
- Repository: `priyanshugajera/DG-Wallet`
- Branch: `main`
- Root Directory: `frontend`
- Build: `npm install && npm run build`
- Publish directory: `dist`
- Build environment: `VITE_API_URL=https://<backend-service>.onrender.com/api`

Configure a rewrite `/*` → `/index.html` with action `Rewrite`.

## Important
Create the backend first. You can temporarily set `CLIENT_ORIGIN=https://example.com`, deploy the backend, create the frontend using the backend URL, then update `CLIENT_ORIGIN` with the final frontend URL and redeploy the backend.

Never commit `.env` files, Atlas credentials, or JWT secrets. Use Render's Environment page.
