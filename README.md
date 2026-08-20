# Full-Stack Task Management Application

A secure, feature-rich Task Management application built with a **NestJS** backend and a **Next.js** frontend. This application features user authentication, private task management with CRUD operations, pagination, filtering, file attachments, automated email notifications, and live weather integration based on task locations.

---

## Features

### 🔐 Authentication & Security
* **JWT-Based Authentication**: Secure registration and login endpoints.
* **Protected Routes**: NestJS guards and Next.js middleware to secure private routes and restrict task ownership.
* **DTO Validation**: Strict payload validation using `class-validator` and `class-transformer`.

### 📝 Task Management
* **Full CRUD Operations**: Create, read, update, and delete tasks specific to the authenticated user.
* **Advanced Querying**: Pagination, filtering (by status, priority, due date range), and sorting on task requests.
* **Rich Task Fields**: Title, description, status, priority, due date, location, and file attachments.

### 🔌 Third-Party Integrations
* **Email Notifications**: Automated emails via SendGrid/Resend/Nodemailer when a task is created or marked as "done".
* **File Uploads**: Attach reference documents or screenshots (stored via Cloudinary/AWS S3 with URLs saved to the task).
* **Live Weather Integration**: OpenWeatherMap API integration displaying current weather conditions based on the task's location field.

---

## Tech Stack

* **Backend**: NestJS, TypeScript, Mongoose/Prisma (MongoDB/PostgreSQL), Passport-JWT
* **Frontend**: Next.js (App Router), Tailwind CSS, React Query / Zustand / Context API
* **Third-Party Services**: SendGrid/Nodemailer, Cloudinary/AWS S3, OpenWeatherMap

---

## Project Structure

```text
├── backend/                # NestJS API
│   ├── src/
│   │   ├── auth/           # Authentication modules & strategies
│   │   ├── tasks/          # Tasks CRUD, service, and schema
│   │   ├── mail/           # Email notification service
│   │   ├── upload/         # File upload handling (Cloudinary/S3)
│   │   └── weather/        # OpenWeatherMap integration
│   └── .env
│
├── frontend/               # Next.js App
│   ├── src/
│   │   ├── app/            # App router pages (dashboard, login, register)
│   │   ├── components/     # Reusable UI components & forms
│   │   └── services/       # API integration layer
│   └── .env
Setup InstructionsPrerequisitesNode.js (v18+ recommended)MongoDB instance or PostgreSQL databaseAPI keys for your chosen third-party services (Email, Cloudinary/S3, OpenWeatherMap)1. Clone the RepositoryBashgit clone [https://github.com/your-username/your-repo-name.git](https://github.com/your-username/your-repo-name.git)
cd your-repo-name
2. Backend SetupNavigate to the backend directory, install dependencies, and configure environment variables.Bashcd backend
npm install
Create a .env file in the backend directory based on .env.example:Code snippetPORT=5000
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_super_secret_jwt_key

# Third-Party API Keys
MAIL_HOST=smtp.sendgrid.net
MAIL_USER=apikey
MAIL_PASSWORD=your_sendgrid_api_key
MAIL_FROM=no-reply@taskapp.com

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

WEATHER_API_KEY=your_openweathermap_api_key
Run the backend development server:Bashnpm run start:dev
3. Frontend SetupOpen a new terminal, navigate to the frontend directory, install dependencies, and configure environment variables.Bashcd frontend
npm install
Create a .env.local file in the frontend directory based on .env.example:Code snippetNEXT_PUBLIC_API_URL=http://localhost:5000
Run the frontend development server:Bashnpm run dev
Open http://localhost:3000 in your browser to view the application.
Environment Variables ReferenceVariableDescriptionPORTPort number for the NestJS backendDATABASE_URLConnection string for MongoDB or PostgreSQLJWT_SECRETSecret key used to sign and verify JSON Web TokensMAIL_* / SendGrid/Resend keysCredentials for sending automated email notificationsCLOUDINARY_* / AWS S3 keysCredentials for handling file and image attachmentsWEATHER_API_KEYAPI key for fetching live weather data via OpenWeatherMapNEXT_PUBLIC_API_URLBase URL pointing to the running backend APIArchitecture Notes & Trade-offsStateless Authentication: Using JWT ensures the backend remains stateless, scaling easily across multiple server instances. Tokens are managed securely on the client side.Separation of Concerns: The NestJS backend cleanly separates business logic into dedicated modules (auth, tasks, mail, upload, weather), making it modular and testable.Error Handling: Implemented a centralized exception filter in NestJS to standardize error responses across all REST endpoints.Trade-offs:Due to time constraints, local storage or third-party cloud buckets (Cloudinary) were prioritized over complex chunked direct-to-S3 bucket uploads.Weather updates are fetched dynamically per task location via API calls; caching mechanisms (like Redis) could be introduced in production to optimize external API rate limits.