# Medicine Stock Management System

An Enterprise-grade SaaS pharmacy inventory management platform built with the MERN stack.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Vite, React Router
- **Backend**: Node.js, Express.js, Socket.io
- **Database**: MongoDB (Mongoose)

## Architecture Overview
The application follows a clean, modular architecture:
- `frontend/`: React frontend with context-based state management and modern premium UI.
- `backend/`: Express backend with controllers, models, and routes.
- **Authentication**: JWT access and refresh tokens, HTTP-only cookies, Role-Based Access Control (Admin, Pharmacist, Staff).
- **Real-time**: Integrated `socket.io` for live dashboard and inventory updates.

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB

### Local Development

1. **Clone the repository**
2. **Setup Server**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` directory (use `.env.example` as reference).
   Start the server:
   ```bash
   npm run dev
   ```

3. **Setup Client**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Docker
To run using Docker Compose:
```bash
docker-compose up -d
```

## Deployment Instructions

### Frontend (Vercel)
1. Push your repository to GitHub.
2. Go to Vercel and import the repository.
3. Select `frontend` as the Root Directory.
4. Framework Preset: `Vite`.
5. Environment Variables:
   - `VITE_API_URL`: Your backend URL (e.g., `https://api.yourdomain.com`)

### Backend (Render)
1. Go to Render dashboard and create a new Web Service.
2. Connect your GitHub repository.
3. Root Directory: `backend`.
4. Build Command: `npm install`.
5. Start Command: `npm start`.
6. Add Environment Variables from your `.env` file. Add your MongoDB Atlas connection string.

### Database (MongoDB Atlas)
1. Create a cluster on MongoDB Atlas.
2. Whitelist your Render IP addresses (or allow access from anywhere `0.0.0.0/0`).
3. Get the Connection String and set it as `MONGO_URI` in Render.

## Features
- **Role-based Authentication**: Admin, Pharmacist, Staff.
- **Dynamic Dashboard**: Real-time stats and analytics using Chart.js.
- **Medicine & Inventory**: Full CRUD with auto-calculations (GST, discounts) and real-time stock alerts.
- **Point of Sale (POS)**: Invoice generation with stock auto-deduction.
- **Premium UI**: Enterprise dark/light mode toggle with animations.
