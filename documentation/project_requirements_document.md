# Project Requirements Document (PRD)

## 1. Project Overview

`eduplay-admin-fullstack` is a full-stack starter kit designed to power an interactive educational and gaming platform. It provides a secure user authentication flow, a protected multi-role dashboard, and a persistent data layer, all built on modern web technologies. With this foundation, you can rapidly develop learning modules, educational games, and comprehensive user management features for students, teachers, and administrators.

This project exists to accelerate development and ensure maintainability and scalability from day one. Key objectives include:

• Delivering role-based access control for admins, teachers, and students.
• Providing a polished UI with theming (light/dark) and accessibility standards.
• Ensuring reliable data storage for user profiles, courses, progress, and game scores.
• Maintaining strong security, performance, and developer productivity.

Success will be measured by completing core features in version 1, passing key security and performance benchmarks, and receiving positive feedback from initial users.

---

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1):**

• Secure sign-up/sign-in flow with `better-auth` and role attribute (`admin`, `teacher`, `student`).
• Protected dashboard layout that changes navigation based on user role.
• CRUD operations for courses, lessons, and basic game instances.
• Interactive game canvas component template for future expansion.
• Data persistence using PostgreSQL and Drizzle ORM (with migrations).
• Reusable UI components (tables, forms, modals) via `shadcn/ui` and Tailwind CSS.
• Dynamic theming support (including dark mode).
• Next.js API routes for backend logic and data fetching.
• Input validation with Zod and basic error handling.

**Out-of-Scope (Later Phases):**

• Social logins (Google, Facebook).
• Headless CMS integration for content management.
• Real-time collaboration or chat features.
• Advanced game physics or multiplayer support.
• Mobile-specific app or native wrappers.
• Full CI/CD pipeline and automated deployments.
• Multi-language or localization support.

---

## 3. User Flow

When a **new user** visits the site, they land on a public landing page with sign-up and login options. After creating an account and selecting or being assigned a role (student, teacher, admin), they are redirected to the protected dashboard. The dashboard features a sidebar menu tailored to their role: admins see user management, teachers see course creation tools, and students see learning modules and games.

Inside the dashboard, users navigate via the sidebar. An **admin** clicks “User Management,” views a table of all accounts, and can update roles. A **teacher** clicks “Create Course,” fills out a form to add lessons or quizzes, and publishes content. A **student** clicks “My Courses,” selects a lesson or game, and interacts with the educational interface. Progress and game scores are saved automatically and shown in a “My Progress” section.

---

## 4. Core Features

- **Authentication & Role Management:** Sign-up, sign-in, password reset, session handling via `better-auth`. Extended user schema includes `role`.
- **Protected Dashboard:** Next.js App Router with server-side protection; dynamic sidebar menus per role.
- **Role-Based Access Control (RBAC):** Middleware or server component guards to restrict pages and API endpoints.
- **Course & Lesson CRUD:** API routes and UI forms for create, read, update, delete of courses and lessons.
- **Game Module Template:** Reusable `InteractiveGameCanvas` component to host various educational games.
- **Persistent Storage:** PostgreSQL database accessed through Drizzle ORM with type-safe models and migrations.
- **UI Components Library:** `shadcn/ui` components styled by Tailwind CSS for tables, forms, modals, and notifications.
- **Theming & Styling:** Light/dark mode toggle, responsive design for desktop and tablet screens.
- **API Endpoints:** Next.js API routes for user management, course data, lesson content, progress tracking.
- **Validation & Error Handling:** Zod schemas for input validation, structured error responses.

---

## 5. Tech Stack & Tools

**Frontend:**
- Next.js (App Router) & React 19
- Tailwind CSS v4
- Component library: `shadcn/ui`

**Backend:**
- Next.js API Routes (Node.js)
- Authentication: `better-auth`
- Language: TypeScript

**Database & ORM:**
- PostgreSQL
- Drizzle ORM + Drizzle Migrations

**Infrastructure & Tooling:**
- Docker & docker-compose for local dev
- Zod for runtime validation
- (Optional) GitHub Actions for CI

**IDE & Plugins (Suggested):**
- VS Code with Cursor.ai, Windsurf

---

## 6. Non-Functional Requirements

- **Performance:** Page load under 2 seconds; API responses under 200 ms.
- **Security:** OWASP Top 10 compliance; CSRF and XSS protection; encrypted sessions.
- **Scalability:** Design for horizontal scaling (stateless API, containerized services).
- **Reliability:** Automated database migrations; 99.9% uptime target in production.
- **Accessibility:** WCAG 2.1 AA standard; keyboard navigation and screen-reader support.
- **Usability:** Consistent design system; clear error messages and form validation feedback.

---

## 7. Constraints & Assumptions

- Assumes availability of a PostgreSQL instance and Docker environment.
- Relies on `better-auth` for auth flows; version updates must be compatible.
- Assumes developers use Node.js v18+ and modern browsers.
- No AI models or external ML services are integrated in version 1.
- Assumes usage of Drizzle’s migration CLI for database changes.

---

## 8. Known Issues & Potential Pitfalls

- **Drizzle Migration Complexity:** Manual conflict resolution when multiple branches change schemas. Mitigation: strict migration naming conventions and review process.
- **Role Logic Edge Cases:** Inconsistent UI if role checks are only client-side. Mitigation: enforce RBAC on server routes and components.
- **UI Library Breaking Changes:** Upgrading `shadcn/ui` may alter component APIs. Mitigation: lock to a stable version and test upgrades in a branch.
- **API Rate Limits:** If heavy game telemetry is recorded, watch for DB write spikes. Mitigation: batch saves or debounce events.
- **Browser Compatibility:** Tailwind CSS custom styles may render differently in older browsers. Mitigation: test on major browser versions and include polyfills if needed.

---

This PRD provides a complete blueprint for building, extending, and maintaining the `eduplay-admin-fullstack` educational gaming platform. It leaves no ambiguity about scope, user journeys, core features, or technical foundations, enabling the AI or development team to proceed with detailed design and implementation phases.