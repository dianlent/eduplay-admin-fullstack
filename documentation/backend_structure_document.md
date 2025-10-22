# Backend Structure Document

## 1. Backend Architecture

We’ve chosen a modern, modular backend that lets us build new features quickly and keeps things organized as the project grows.

- **Framework**: Next.js API Routes handle our server logic in the same codebase as our frontend. This reduces context switching and simplifies deployment.  
- **Language**: TypeScript ensures strong typing everywhere, catching errors early and making our code easier to understand.  
- **Design Patterns**:  
  - **MVC-like separation**: API Routes serve as controllers, Drizzle ORM models act as our data layer, and utility functions in `lib/` handle shared logic (like authentication).  
  - **Component-driven development**: We build reusable UI and logic components that can be combined to create pages and API handlers.  
- **Scalability & Performance**:  
  - Each API Route can scale independently in a serverless environment (e.g., Vercel Functions or AWS Lambda).  
  - Type-safe queries via Drizzle ORM minimize runtime database errors.  
  - Dockerized setup lets us replicate production-like environments locally and spin up multiple service instances if needed.

This setup makes adding new endpoints, data models, or services straightforward without tangled dependencies.

## 2. Database Management

Our data lives in PostgreSQL, a battle-tested relational database, and we interact with it through Drizzle ORM for type safety.

- **Database Type**: SQL (PostgreSQL)  
- **ORM**: Drizzle ORM in TypeScript for building and running queries, plus built-in migration tools to manage schema changes.  
- **Data Structure & Access**:  
  - Tables represent core entities: users, courses, lessons, game scores, etc.  
  - Drizzle generates type-safe query builders so we never write raw SQL.  
  - Migrations live alongside code in `/db/migrations`, ensuring everyone’s schema stays in sync.
- **Best Practices**:  
  - Use transactions for multi-step operations (e.g., enrolling a student and creating an initial progress record).  
  - Index columns used frequently in filters or joins (e.g., `user.role`, `lesson.course_id`).  
  - Archive old game scores or logs into separate tables if they exceed performance thresholds.

## 3. Database Schema

### Human-Readable Overview

- **Users**: Stores student, teacher, and admin accounts, including email, password hash, role, and timestamps.  
- **Courses**: High-level entities representing a set of lessons and games.  
- **Lessons**: Individual learning modules tied to a course.  
- **Game_Scores**: Records each play session's score, tied to a user and a lesson or game.  
- **Progress**: Tracks which lessons a student has started or completed, with timestamps.

### PostgreSQL Schema (SQL)

```sql
-- Users table with role-based access
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin','teacher','student')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Courses created by teachers
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  teacher_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Lessons within a course
CREATE TABLE lessons (
  id SERIAL PRIMARY KEY,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Game scores per user per lesson/game
CREATE TABLE game_scores (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INTEGER REFERENCES lessons(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  played_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Progress tracking for students
CREATE TABLE progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INTEGER REFERENCES lessons(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL CHECK (status IN ('not_started','in_progress','completed')),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);
```

## 4. API Design and Endpoints

We follow a RESTful style using Next.js API Routes. Each file under `/pages/api` (or `/app/api` in App Router) corresponds to an endpoint.

Key endpoints:

- **Authentication** (`/api/auth`)  
  - POST `/signup`: Create a new user (student/teacher) with hashed password.  
  - POST `/login`: Verify credentials, start a session cookie.  
  - POST `/logout`: Clear session cookie.  
- **User Management** (`/api/users`)  
  - GET `/`: List users (admin only).  
  - GET `/:id`: Retrieve user details.  
  - PUT `/:id/role`: Update a user’s role (admin only).  
- **Courses & Lessons** (`/api/courses`, `/api/lessons`)  
  - GET `/courses`: All courses (student and teacher).  
  - POST `/courses`: Create new course (teacher only).  
  - PUT `/courses/:id`: Update course metadata (teacher only).  
  - DELETE `/courses/:id`: Remove course (teacher/admin).  
  - Similar CRUD for `/api/lessons`, scoped under course.  
- **Game Scores & Progress** (`/api/progress`, `/api/scores`)  
  - POST `/progress`: Update or create progress record (student).  
  - GET `/progress/:user_id`: Fetch progress for a student.  
  - POST `/scores`: Submit new game score.  
  - GET `/scores/:user_id`: List past scores.

Each endpoint checks the user’s session and role before performing actions, ensuring only authorized roles can modify or view certain data.

## 5. Hosting Solutions

We recommend a cloud setup for reliability and easy scaling.

- **Platform**: AWS (alternatively Vercel or Heroku)  
- **Compute**: AWS ECS Fargate or Lambda functions to run the Next.js serverless API.  
- **Database**: Amazon RDS for PostgreSQL with automated backups and Multi-AZ for high availability.  
- **Containerization**: Docker images defined in `Dockerfile` and orchestrated with `docker-compose` (local) or AWS ECR/ECS (production).

Benefits:

- Pay-as-you-go pricing and automatic scaling.  
- Managed database with encryption at rest and automated snapshots.  
- Easy rollback and version management using Docker tags or Lambda versions.

## 6. Infrastructure Components

- **Load Balancer**: AWS Application Load Balancer or CloudFront in front of our API to distribute traffic.  
- **Caching**:  
  - **Redis** (AWS ElastiCache) caches session data or frequently accessed queries (e.g., course lists).  
  - **In-route caching**: HTTP caching headers on static assets served from the Next.js app.  
- **Content Delivery Network (CDN)**: CloudFront (AWS) or Vercel’s built-in CDN for static files and optimized images.  
- **Environment Management**:  
  - Environment variables stored securely in AWS Secrets Manager or Vercel’s Dashboard.  
  - CI/CD pipelines (e.g., GitHub Actions) deploy Docker images or trigger serverless function updates.

## 7. Security Measures

- **Authentication & Sessions**:  
  - Using `better-auth` to handle secure password hashing and session cookies (HTTP-Only, sameSite=strict).  
  - Consider JWT for stateless APIs if scale demands it.  
- **Authorization (RBAC)**:  
  - Middleware on API Routes checks `session.role` against required permissions.  
  - UI components hide or disable actions based on role.  
- **Data Encryption**:  
  - SSL/TLS for all in-transit data (HTTPS everywhere).  
  - Encryption at rest enabled on the RDS instance.  
- **Input Validation & Sanitization**:  
  - Zod schemas on every API handler to prevent malformed or malicious input.  
- **OWASP Best Practices**:  
  - Rate limiting on login endpoints to prevent brute-force attacks.  
  - Helmet or similar HTTP headers middleware (if using a custom Express server) to mitigate common vulnerabilities.

## 8. Monitoring and Maintenance

- **Logging & Error Tracking**:  
  - Sentry for capturing exceptions in both API Routes and React components.  
  - Winston or pino for structured server logs, shipped to AWS CloudWatch Logs.  
- **Performance Metrics**:  
  - AWS CloudWatch or DataDog to monitor CPU, memory, latency, and RPS (requests per second).  
  - Endpoint-level tracing (e.g., AWS X-Ray) for slow API calls.  
- **Health Checks & Alerts**:  
  - ECS/Lambda health checks auto-restart unhealthy containers/functions.  
  - Alerting on error rate spikes or high latency via CloudWatch Alarms or PagerDuty.  
- **Maintenance Strategy**:  
  - Weekly dependency updates via automated tools (e.g., Dependabot).  
  - Scheduled database vacuuming and index maintenance.  
  - Quarterly security audits and penetration tests.

## 9. Conclusion and Overall Backend Summary

Our backend structure provides a clear, scalable, and secure foundation for the eduplay educational platform. By using Next.js API Routes with TypeScript, PostgreSQL with Drizzle ORM, and a containerized deployment on AWS, we achieve:

- **Scalability**: Serverless or container orchestrations adapt to traffic spikes.  
- **Maintainability**: Modular code, type safety, and declarative migrations keep the codebase organized.  
- **Security**: Role-based access control, encrypted data, and hardened endpoints protect user information.  
- **Performance**: Load balancers, caching, and CDNs ensure fast, reliable responses worldwide.

With this setup, both small teams and large organizations can confidently build out new features—like advanced gamification, richer course analytics, or third-party integrations—knowing the backend will support growth and change without major rewrites.