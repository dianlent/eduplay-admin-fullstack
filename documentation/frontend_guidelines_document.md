# Frontend Guideline Document

This document outlines the frontend architecture, design principles, and technologies used in the `eduplay-admin-fullstack` project. It is written in straightforward language so that anyone—technical or non-technical—can understand the structure and choices made for the frontend.

## 1. Frontend Architecture

### Overview
- Framework: **Next.js (App Router)**
- Library: **React 19**
- Language: **TypeScript**
- Styling: **Tailwind CSS v4** with **shadcn/ui** components

The frontend is a Next.js application using the App Router. React 19 powers the interactive parts, while TypeScript provides type safety. Tailwind CSS delivers a utility-first approach to styling, and shadcn/ui gives a library of prebuilt, accessible components.

### Scalability, Maintainability & Performance
- **File-based routing** and **modular directories** (`/app`, `/components`, `/lib`, `/db`) keep code organized.
- **Component-driven development** lets you build small, reusable pieces that combine into pages, making the code easier to maintain and extend.
- **TypeScript** catches errors early, improving long-term reliability.
- **Next.js optimizations** (server-side rendering, static generation, API Routes) ensure pages load quickly and scale under heavy use.

## 2. Design Principles

### Key Principles
1. **Usability**: Clear navigation, intuitive controls, and visible feedback make the app easy for students, teachers, and admins.
2. **Accessibility**: All components follow WCAG guidelines (e.g., proper contrast, keyboard navigability, meaningful alt text).
3. **Responsiveness**: Mobile-first design ensures a smooth experience on phones, tablets, and desktops.
4. **Consistency**: Shared styles, a defined color palette, and standard component behaviors give users a uniform experience.

### Application of Principles
- **Forms & Buttons**: Large click areas, descriptive labels, and real-time validation messages.
- **Navigation**: A sidebar and header that collapse or expand based on screen size. Role-based links ensure users only see what they need.
- **Feedback**: Loading spinners, toast messages, and modal dialogs confirm user actions (e.g., “Course saved,” “Permission denied”).

## 3. Styling and Theming

### Styling Approach
- **Utility-first** with **Tailwind CSS**: Write classes directly in markup (`px-4`, `text-lg`, `bg-primary`), reducing custom CSS.
- **shadcn/ui**: Prebuilt React components (tables, forms, modals) styled with Tailwind under the hood.
- **No CSS pre-processor**: Tailwind’s JIT engine covers most needs without SASS or LESS.

### Theming
- **Dynamic theming** via CSS variables and Tailwind’s `dark:` modifier.
- Togglable **light** and **dark** modes stored in `localStorage` and synced via a React Context.

### Visual Style
- Modern, flat design with gentle glassmorphism on cards and modals (semi-transparent backgrounds, subtle blur).
- Emphasis on whitespace, legible typography, and clear hierarchy.

### Color Palette
| Role       | Light Mode   | Dark Mode    |
|------------|--------------|--------------|
| Primary    | #3B82F6 (Blue)   | #60A5FA   |
| Secondary  | #10B981 (Green)  | #34D399   |
| Accent     | #F59E0B (Yellow) | #FBBF24   |
| Neutral 1  | #F3F4F6 (Gray-100) | #1F2937 (Gray-800) |
| Neutral 2  | #9CA3AF (Gray-400) | #9CA3AF  |
| Danger     | #EF4444 (Red)    | #F87171   |

### Fonts
- Primary font: **Inter** (system-font fallbacks)
- Fallback fonts: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto`

## 4. Component Structure

### Organization
- `/components/`: Reusable, self-contained UI pieces (buttons, form controls, cards).
- `/app/dashboard/`: Pages and layouts for the admin, teacher, and student portals.
- `/lib/`: Auth utilities, API clients, theme toggling logic.
- `/db/`: Drizzle ORM schemas and migration scripts.

### Reuse and Composition
- **Atomic Design**: Start with atoms (Button, Input), build molecules (FormField, DataRow), then organisms (UserTable, CourseEditor).
- **Props & Slots**: Components accept props for customization (e.g., `<Modal title="Save course" />`).
- **Context**: Shared state (auth, theme) injected via React Context, reducing prop drilling.

Benefits:
- Faster development: build new pages by combining existing components.
- Easier maintenance: one change in a component fixes it everywhere.

## 5. State Management

### Approach
- **React Context** for global state: auth session, theme mode.
- **Local component state** for UI interactions (form inputs, toggle switches).
- **Suggested for complex data**: Zustand or Jotai if you need real-time progress tracking or game state across many components.

### Auth State Flow
1. User signs in via `/api/auth` (Next.js API Route).
2. Session object (with `role`) stored in a secure HTTP-only cookie.
3. `AuthProvider` Context reads session on page load, exposes `user` and `role` to child components.
4. Components check `role` for conditional rendering (e.g., teacher vs. admin sidebar links).

## 6. Routing and Navigation

- **Next.js App Router**: File-based routes in `/app`.
- **Layouts**: Shared `layout.tsx` in `/app/dashboard` for the sidebar and header.
- **Dynamic routes**: e.g., `/app/dashboard/users/[id]/edit` for editing a specific user.
- **Linking**: `<Link href="/dashboard/courses" />` for client-side transitions and prefetching.

Navigation is role-aware. A middleware or higher-order component guards protected routes and redirects unauthorized access to the sign-in page.

## 7. Performance Optimization

- **Code Splitting & Lazy Loading**: Use `next/dynamic` to load heavy components (e.g., game canvas) only when needed.
- **Image Optimization**: `<Image>` component from Next.js automatically resizes and serves modern formats.
- **Caching**: Static assets and API responses are cached (ISR or SWR) to reduce server load and speed up repeat visits.
- **Tree Shaking**: Tailwind’s JIT removes unused classes in production builds.
- **Bundle Analysis**: Use `next-bundle-analyzer` to identify large dependencies and split them.

## 8. Testing and Quality Assurance

### Unit Tests
- Framework: **Jest** with **React Testing Library**
- Focus: Individual components and utility functions (e.g., form validators, theme toggler).

### Integration Tests
- Validate how multiple components work together (e.g., UserManagementTable fetching data and rendering rows).
- Tools: React Testing Library’s `render` with mocking of Next.js router and fetch API.

### End-to-End (E2E) Tests
- Framework: **Cypress** or **Playwright**
- Scenarios: Sign-up/sign-in flows, role-based access control, dashboard navigation, form submissions.

### Validation & Linting
- **Zod** for runtime input validation on forms and API handlers.
- **ESLint** with Next.js and TypeScript rules.
- **Prettier** for consistent code formatting.

### CI/CD
- Automated pipelines (e.g., GitHub Actions) run lint, tests, and build on each push to ensure reliability before deployment.

## 9. Conclusion and Overall Frontend Summary

This frontend setup combines Next.js, React 19, and TypeScript for a solid, scalable foundation. Tailwind CSS and shadcn/ui accelerate UI development while enforcing consistency and accessibility. A component-driven structure, backed by React Context (and optionally Zustand/Jotai), keeps state management clear and maintainable. Next.js App Router simplifies routing, and built-in performance features (lazy loading, image optimization) ensure a smooth user experience. Finally, a robust testing strategy and automated CI/CD pipeline safeguard code quality as the platform grows.

By following these guidelines, developers and stakeholders can confidently build, maintain, and extend the `eduplay-admin-fullstack` frontend—crafting an engaging, reliable educational and gaming platform for students, teachers, and administrators alike.