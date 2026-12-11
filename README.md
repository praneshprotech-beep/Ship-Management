# CargoFlow — Shipping Container Management System

CargoFlow is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) shipping container management platform supporting **Admin** operations and **Customer** self-service portals.

## Features

- **Public Website:** Home, About Us, Services, Available Containers (with search & filters), Container Details, Live Shipment Tracking, Contact Us, Login, and Register.
- **Customer Portal:** Overview dashboard, Container Booking (with atomic reservation), Payment (Razorpay Test Mode or clearly-labelled Development Payment Simulator), PDF Invoice downloads, Shipment Tracking, Notifications, and Profile management.
- **Admin Dashboard:** Dynamic MongoDB analytics & Recharts visualizations, Container CRUD, Booking approval/rejection, Shipment creation & milestone updates, Customer account management, Payment logs, and CSV report export.
- **Real-Time Updates:** Socket.IO powers live shipment tracking updates and in-app notifications.

## Project Structure

- `backend/` — Express.js + Mongoose + Socket.IO REST API
- `frontend/` — React + Vite + Tailwind CSS + Recharts + Socket.IO Client

## Setup & Running Locally

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
Create a local `backend/.env` and configure the backend settings there, including `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`. `CLIENT_URLS` can contain a comma-separated list of additional allowed frontend origins. For zero-config local development, set `USE_IN_MEMORY_DB=true`; set it to `false` and provide `MONGODB_URI` to connect to a persistent MongoDB instance. Do not commit `backend/.env`; it contains secrets.

Default seeded admin credentials (from `.env`):
- **Email:** `admin@cargoflow.com`
- **Password:** `Admin@123456`

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

`frontend/.env` contains public Vite configuration. `VITE_API_URL` and `VITE_SOCKET_URL` point to the backend; the image URL variables are optional. Never put secrets in `VITE_` variables because they are included in the browser bundle. For deployment, set `CLIENT_URL` or `CLIENT_URLS` (including the exact Vercel origin) and `MONGODB_URI` in the backend environment.

### 3. Run Backend Integration Tests
```bash
cd backend
npm test
```
