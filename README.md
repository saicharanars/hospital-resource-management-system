***

# HRMS Server (Microservices)

A robust, scalable backend system for Hospital Resource Management built with **Node.js**, **Express**, and **TypeScript** within an **Nx Monorepo**. This project utilizes a microservices architecture to separate concerns between Authentication, Appointment management, and the API Gateway.

## 🚀 Key Features

*   **Microservices Architecture**: Separated services for Gateway, Auth, and Appointments.
*   **API Gateway**: Centralized entry point with Proxying, **Helmet** security, **CORS**, and **Rate Limiting** (Redis).
*   **Authentication & Authorization**:
    *   JWT-based stateless authentication.
    *   Role-Based Access Control (RBAC): Admin, Doctor, Patient.
    *   **Google OAuth 2.0** integration.
    *   Secure Password Reset flow via Email (Nodemailer).
*   **Appointment Management**:
    *   Doctor availability and slot management.
    *   Atomic booking operations using **Mongoose Transactions**.
    *   **Redis Caching** (Cache-aside pattern) for high performance.
*   **Developer Experience**:
    *   **Drizzle ORM** for PostgreSQL (Auth Service).
    *   **Mongoose** for MongoDB (Appointment Service).
    *   **Zod** for runtime schema validation.
    *   **Pino** for structured JSON logging.
    *   **Swagger/OpenAPI** documentation.

## 🛠 Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Framework** | Node.js, Express.js |
| **Language** | TypeScript |
| **Build Tool** | Nx Monorepo |
| **Databases** | PostgreSQL (Auth), MongoDB (Appointments), Redis (Caching/Rate Limit) |
| **ORMs** | Drizzle ORM, Mongoose |
| **Validation** | Zod |
| **Logging** | Pino |
| **Containerization** | Docker, Docker Compose |

---

## 📂 Project Structure

```text
apps/
├── api-gateway/          # Entry point, Proxy, Rate Limiting, Swagger
├── auth-service/         # User mgmt, Auth, Google OAuth (PostgreSQL)
└── appointment-service/  # Slots, Booking, Availability (MongoDB + Redis)
libs/
└── common/               # Shared Zod schemas, Error handling, Types
```

---

## ⚡ Getting Started

### Prerequisites

*   **Node.js** (v18+)
*   **pnpm** (Recommended package manager)
*   **Docker** & **Docker Compose** (for DBs and Redis)

### 1. Clone & Install
```bash
git clone <repository-url>
cd hrms-server
pnpm install
```

### 2. Infrastructure Setup (Databases)
Start PostgreSQL, MongoDB, and Redis using Docker Compose:
```bash
docker compose up -d
```

### 3. Environment Variables
Create a `.env` file in the root (or specific app folders depending on your Nx setup).
*Below is a combined example of required variables:*

```env
# --- Gateway ---
PORT=3000
AUTH_SERVICE_URL=http://localhost:3001
APPOINTMENT_SERVICE_URL=http://localhost:3002
REDIS_URL=redis://localhost:6379

# --- Auth Service ---
AUTH_PORT=3001
DATABASE_URL=postgres://user:password@localhost:5433/auth_db
JWT_SECRET=your_super_secret_key
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_password

# --- Appointment Service ---
APPOINTMENT_PORT=3002
MONGO_URI=mongodb://localhost:27017/appointment_db
```

### 4. Database Migrations
Run the Drizzle migrations for the Auth Service (PostgreSQL):
```bash
pnpm nx run auth-service:db-migrate
```

### 5. Running the Services
You can run all services simultaneously or individually.

**Run All Services:**
```bash
pnpm nx run-many -t serve
```

**Run Individual Services:**
```bash
pnpm nx serve api-gateway
pnpm nx serve auth-service
pnpm nx serve appointment-service
```

---

## 📖 API Documentation

Once the **API Gateway** is running, you can access the Swagger UI documentation at:

```
http://localhost:4000/api-docs
```

This includes OpenAPI definitions for User and Appointment routes.

---

## 🐳 Docker Production Build

To build the Docker images for production using Nx:

```bash
# Build API Gateway
pnpm nx run api-gateway:docker:build

# Build Auth Service
pnpm nx run auth-service:docker:build

# Build Appointment Service
pnpm nx run appointment-service:docker:build
```

---


## 🤝 Contributing

1.  Fork the repository.
2.  Create your feature branch (`git checkout -b feat/amazing-feature`).
3.  Commit your changes (`git commit -m 'feat: add amazing feature'`).
4.  Push to the branch (`git push origin feat/amazing-feature`).
5.  Open a Pull Request.

---

**License**
MIT