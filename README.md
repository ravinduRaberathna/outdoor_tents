# SPARK AIR — Inflatable Air Tents & Outdoor Living (MERN Stack)

Full-stack product catalog & admin panel built with MongoDB Atlas, Express, React (Vite + Tailwind CSS), and Node.js. Designed to run seamlessly on **Vercel** (for client preview) and **VPS** (for production), with **Cloudinary Signed Direct Upload** for product photos and demo videos (Reels) plus direct **WhatsApp** ordering/inquiry (`078 765 7034`).

## Project Structure

- `backend/` — Express API + Mongoose models + JWT auth + Cloudinary signature endpoint (`api/index.js` for Vercel, `server.js` for VPS/local)
- `frontend/` — React + Tailwind CSS storefront & `/admin` dashboard

---

## 1. Setup MongoDB Atlas & Cloudinary

1. **MongoDB Atlas**:
   - Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
   - Add a database user and allow Network Access (`0.0.0.0/0` for Vercel serverless).
   - Copy your connection string (`mongodb+srv://...`).
2. **Cloudinary (Images & Videos)**:
   - Create a free account at [Cloudinary](https://cloudinary.com/).
   - Copy `Cloud Name`, `API Key`, and `API Secret` from the Cloudinary Dashboard.

---

## 2. Local Development

### Backend
```bash
cd backend
cp .env.example .env
# Edit .env and add MONGODB_URI, JWT_SECRET, and CLOUDINARY_* keys
npm install
npm run seed   # Optional: loads sample SPARK AIR categories & products
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

- Storefront: `http://localhost:5173`
- Admin Panel: `http://localhost:5173/admin`
- Default Admin Credentials (configurable in `backend/.env`):
  - Email: `admin@sparkair.com`
  - Password: `SparkAir@2026`

---

## 3. Deploying to Vercel (Frontend + Backend Separately)

1. **Deploy `backend/`**:
   - Import the repo in Vercel and set **Root Directory** to `backend`.
   - Add Environment Variables: `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLIENT_URLS` (set after frontend deploys, or include `ALLOW_VERCEL_PREVIEWS=true`).
2. **Deploy `frontend/`**:
   - Import the repo as a second Vercel project and set **Root Directory** to `frontend`.
   - Set `VITE_API_URL=https://<your-backend-vercel-domain>/api`.
3. Update `CLIENT_URLS` in the backend Vercel project to your frontend URL (e.g., `https://spark-air.vercel.app`).

---

## 4. Moving to a VPS Later

No code changes needed:
1. Clone `backend/` on your VPS, create `.env`, and run with PM2: `pm2 start server.js --name spark-air-api`.
2. Build `frontend/` (`VITE_API_URL=https://api.yourdomain.com/api npm run build`) and serve `frontend/dist` with Nginx.
