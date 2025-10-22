# Security Guidelines for eduplay-admin-fullstack

This document outlines the security best practices and design principles tailored to the **eduplay-admin-fullstack** repository—a modern full-stack starter kit for an interactive educational and gaming platform. It ensures that as you extend this foundation, security is embedded by design at every layer.

---

## 1. Security by Design

- **Embed Security Early**: Incorporate threat modeling and security requirements when adding features (e.g., role management, course creation, game logic).
- **Least Privilege**: Grant each service, API route, and database user only the permissions required to perform its function.
- **Defense in Depth**: Apply multiple controls (network, application, data, runtime) so that a single failure does not compromise the entire system.

---

## 2. Authentication & Access Control

### 2.1 Robust Authentication (better-auth)
- Leverage the battle-tested `better-auth` library for sign-up, sign-in, password hashing (bcrypt/Argon2), and secure session storage.
- Enforce a **strong password policy**: minimum length 12, mix of upper/lower case, numbers, symbols, and periodic rotation for administrative accounts.
- Enable **Multi-Factor Authentication (MFA)** for teacher and admin roles.

### 2.2 Session Management
- Use unpredictable, cryptographically secure session IDs.
- Store sessions server-side or in encrypted HTTP-only, Secure cookies with `SameSite=Strict`.
- Enforce **idle** and **absolute timeouts**. Provide a secure logout endpoint to destroy sessions.

### 2.3 Role-Based Access Control (RBAC)
- Extend the Drizzle `users` schema with a `role` enum (`admin`, `teacher`, `student`).
- Implement server-side middleware (e.g., Next.js middleware or API route guard) that verifies a user’s JWT/session and ensures they have the required role before accessing protected routes.
- Define and document permissions per role. E.g., only `admin` can update other users’ roles; only `teacher` can create/edit courses.

---

## 3. Input Handling & Validation

- **Always Validate on the Server**: Use a library like **Zod** or **Joi** in your API routes and server components. Never trust client-side validation alone.
- **Prevent Injection**:
  - Use Drizzle ORM’s parameterized queries to avoid SQL injection.
  - Sanitize any user-supplied data before passing it to system commands or shell.
- **Output Encoding**: When rendering user-provided text in React, rely on automatic escaping. For rich text, sanitize HTML with a vetted library (e.g., DOMPurify).
- **File Upload Security**:
  - Restrict by MIME type, extension, and maximum file size.
  - Store uploads outside the web root or in an object store (e.g., S3) with limited permissions.
  - Scan for malware if possible.
- **Template Safety**: Avoid direct interpolation of user input in server-side templates.

---

## 4. Data Protection & Privacy

- **Encrypt in Transit**: Enforce TLS 1.2+ for all web traffic. Redirect HTTP to HTTPS in production.
- **Encrypt at Rest**:
  - Enable database encryption features (e.g., PostgreSQL TDE) when available.
  - Use field-level encryption for highly sensitive data (PII) if regulations demand.
- **Secrets Management**:
  - Store API keys, database credentials, and JWT secrets in a vault or managed service (e.g., AWS Secrets Manager, HashiCorp Vault).
  - Do not commit secrets into source code or environment files in VCS.
- **Logging & Error Handling**:
  - Mask or redact PII in logs.
  - Return generic error messages to clients; log detailed stack traces only in a secure, access-controlled location.

---

## 5. API & Service Security

- **Strict HTTPS Enforcement**: All API endpoints must require TLS.
- **Rate Limiting & Throttling**: Use tools like `express-rate-limit` or cloud WAF to mitigate brute-force and denial-of-service attacks.
- **CORS Configuration**: Restrict origins to only your front-end domains. Deny all others by default.
- **Input & Output Validation**: Apply request validation schemas and enforce response schemas to avoid over-exposure of data.
- **HTTP Method Enforcement**: Use GET for reads, POST for creates, PUT/PATCH for updates, DELETE for removals. Reject inappropriate methods with `405 Method Not Allowed`.
- **API Versioning**: Prefix routes with `/api/v1/...` to allow safe evolution.

---

## 6. Web Application Security Hygiene

- **CSRF Protection**: Implement anti-CSRF tokens for all state-changing forms and fetch requests.
- **Security Headers**:
  - `Content-Security-Policy`: define allowed script, style, and resource sources.
  - `Strict-Transport-Security`: `max-age=63072000; includeSubDomains; preload`.
  - `X-Frame-Options: DENY` or CSP frame-ancestors none.
  - `X-Content-Type-Options: nosniff`.
  - `Referrer-Policy: no-referrer-when-downgrade`.
- **Secure Cookies**: Set `HttpOnly`, `Secure`, and `SameSite=Strict` on all session and authentication cookies.
- **Subresource Integrity (SRI)**: Apply SRI hashes to critical CDN-loaded scripts and styles.
- **Local Storage Caution**: Never store tokens or PII in localStorage or sessionStorage. Use HttpOnly cookies.

---

## 7. Infrastructure & Configuration Management

- **Server Hardening**:
  - Disable unused services, change default ports, and remove default accounts.
  - Apply least privilege to OS users and Docker containers.
- **TLS/SSL Best Practices**:
  - Use a modern cipher suite (e.g., ECDHE with AES-GCM).
  - Disable TLS 1.0/1.1 and all insecure protocols (SSLv3).
- **Docker & Compose**:
  - Run services as non-root inside containers.
  - Do not mount host `/var/run/docker.sock` unless absolutely necessary.
- **Keep Software Updated**: Regularly patch OS, Docker images, Node.js, Next.js, and all dependencies.
- **Disable Debug in Production**: Set `NODE_ENV=production` and remove any verbose logging or diagnostic endpoints.

---

## 8. Dependency Management

- **Use a Lockfile**: Commit `package-lock.json` or `yarn.lock` to ensure reproducible builds.
- **Minimal Dependencies**: Periodically review and prune unused libraries to reduce your attack surface.
- **Vulnerability Scanning**: Integrate SCA tools (e.g., `npm audit`, Snyk, GitHub Dependabot) into your CI pipeline to detect and fix known CVEs.
- **Trusted Sources**: Only install from reputable registries. Pin direct dependencies to a specific version or use commit SHAs for Git packages.

---

## 9. Continuous Security Practices

- **Automated Testing**: Write unit and integration tests that include security scenarios (e.g., forbidden role access, XSS payload rejection).
- **CI/CD Integration**: In your GitHub Actions or other pipelines, include linting, type checking, dependency scans, and secret scans before merging.
- **Periodic Reviews**: Conduct regular code reviews and threat assessments, especially when adding new features like user role updates or file uploads.
- **Incident Response Plan**: Define a process for detecting, reporting, and mitigating security incidents.

---

By adhering to these guidelines, you ensure that the **eduplay-admin-fullstack** project remains a secure, reliable, and maintainable foundation for your interactive educational platform. Always treat security as a continuous journey—proactively identify risks, implement controls, and verify effectiveness through testing and review.