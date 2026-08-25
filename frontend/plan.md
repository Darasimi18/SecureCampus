# SecureCampus Frontend Implementation Plan

## Purpose

SecureCampus is a fictional university student portal for a CPE 510 cybersecurity demonstration. This repository contains the frontend experience only. It is designed to look and behave like a client connected to a backend while using deterministic local data and simulated requests.

The project will eventually support two versions:

1. Vulnerable version
2. Secured version

Both versions must use the same routes, components, fields, and visual experience. Security differences belong behind a replaceable service boundary, not in duplicated screens.

## Technology

- React 19 with TypeScript
- Vite
- Tailwind CSS through the existing Vite plugin
- React Router DOM for all application routes
- Local typed mock data and asynchronous mock service behavior

No real backend, database, credentials, JWT/session implementation, cryptography, or security guarantees are included in the frontend implementation.

## Route Map

### Public routes

- `/` - SecureCampus landing page and portal status preview
- `/login` - Login form with email/username, password, role selector, validation, loading state, and links
- `/register` - Student registration form

### Student routes

- `/student` - Dashboard with academic statistics, announcements, and results snapshot
- `/student/profile` - Student identity and academic profile
- `/student/results` - Course results table with scores, grades, units, and summary statistics
- `/student/announcements` - Campus announcement feed

### Administrator routes

- `/admin` - Administration dashboard with directory metrics and recent activity
- `/admin/students` - Searchable student directory
- `/admin/students/:studentId` - Student detail and latest results view
- `/admin/announcements` - Announcement management view
- `/admin/announcements/new` - Create-announcement form with validation and submission feedback

Logout is available from each authenticated shell and returns to `/login`.

## Data and Backend Feel

The frontend uses domain-shaped records for users, roles, students, results, and announcements. A `mockRequest` helper provides a small asynchronous delay so loading and transition states can be demonstrated.

The service boundary should eventually expose functions similar to:

- `login(credentials)`
- `registerStudent(payload)`
- `getStudentProfile(studentId)`
- `getResults(studentId)`
- `getAnnouncements()`
- `getStudents(query)`
- `getStudentById(studentId)`
- `createAnnouncement(payload)`

The current implementation keeps these records local to the UI. Future backend adapters can replace the mock functions without changing route components.

## Shared UI

- SecureCampus brand and portal status indicator
- Responsive authenticated sidebar and top bar
- Role-aware navigation for students and administrators
- Page headers with context, descriptions, and actions
- Dashboard statistic cards
- Announcement list renderer shared by student and administrator views
- Data tables with responsive horizontal scrolling
- Profile and record detail cards
- Form fields, validation messages, loading feedback, and success feedback
- Accessible focus states and responsive mobile layouts

## Roles and Demo State

The demo login provides explicit Student and Administrator roles. Any non-empty email is accepted for the frontend demonstration. The selected user is held in local React state, and protected routes redirect to `/login` when no matching role is present.

This client-side role check is only a presentation mechanism. It must not be treated as authorization. Real authorization belongs on the backend in both the vulnerable and secured versions.

## Security Demonstration Boundary

The UI and route structure remain identical between the vulnerable and secured versions. A future configuration or service adapter can select the version and demonstrate differences in request validation, session handling, access control, and response safety.

The frontend should show only a subtle demo status label. It should not expose real credentials, claim that client-side guards are secure, or implement security controls that belong on a server.

## Verification Checklist

- Run `npm run build` and confirm TypeScript and Vite compilation.
- Run `npm run lint` after reinstalling dependencies if the local `oxlint` native binding is unavailable.
- Open every public, student, and administrator route directly.
- Confirm the student role reaches only student routes.
- Confirm the administrator role reaches only administrator routes.
- Confirm logged-out users are redirected to `/login`.
- Confirm logout returns to the login screen.
- Exercise form validation, loading, success, and error feedback.
- Search the student directory and open a student detail route.
- Create an announcement and confirm submission feedback.
- Check mobile and desktop layouts, keyboard focus, labels, and table readability.
- Confirm vulnerable and secured modes preserve identical UI behavior and route structure.

## Current Implementation Status

- React Router DOM route shell: implemented
- Public landing, login, and registration screens: implemented
- Student dashboard, profile, results, and announcements: implemented
- Administrator dashboard, student directory, student detail, and announcements: implemented
- Typed local demo records and simulated request state: implemented
- Responsive SecureCampus visual system: implemented
- Replaceable vulnerable/secured service adapters: future backend integration
