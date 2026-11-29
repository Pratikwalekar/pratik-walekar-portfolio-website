# Authentication & Authorization Specification

## Authentication Mechanism
- **Bearer JWT Tokens**:
  - `AccessToken`: Short-lived (15 minutes). Sent in the `Authorization: Bearer <token>` header.
  - `RefreshToken`: Long-lived (7 days). Stored in secure HTTP-only cookies.

## RBAC Roles
- `ADMIN`: Full access to create, update, delete portfolio items, settings, and read contact messages.
- `USER` / `GUEST`: Public read-only access to published portfolio sections.
