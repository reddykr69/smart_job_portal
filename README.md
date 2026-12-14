# Smart Job Portal: Skill Validation & Real-Time Hiring Insights

A full-stack job portal that scores what candidates can **prove** rather than just what they **claim**. Candidates verify their skills through server-graded quizzes, employers see explainable skill-by-skill match breakdowns alongside real-time hiring insights, and administrators govern the platform from a dedicated Admin Portal.

---

## Core Features

### 1. Skill Validation & Weighted Matching Engine
- Every skill is tracked as **`SELF_DECLARED`** or **`VERIFIED`**.
- Candidates take 5-question MCQ quizzes (`java`, `spring boot`, `sql`, `react`, `javascript`, `python`) graded strictly on the server (60% pass mark; correct answers are never exposed to the client).
- **Weighted Scoring**:
  - Verified skill = **`1.0×` weight**
  - Self-declared skill = **`0.5×` weight**
  - `matchScore = Math.round(sum(weights) * 100.0 / requiredSkills.size())`
- Passing a quiz automatically recalculates `matchScore` for all of that seeker's `PENDING` applications.

### 2. Explainable Hiring & Real-Time Employer Insights
- **Skill Evaluation Modal**: Color-coded skill chips (Verified green, Self-declared amber, Missing red), legend, education & experience cards, inline PDF resume viewer, and Accept/Reject actions.
- **Live Insights Dashboard**: Auto-refreshes every 5 seconds with a `LIVE` indicator, KPI cards, applicants-per-job bar chart, match score distribution, status donut chart, and **Top Missing Skills**.

### 3. Seeker Dashboard & Skill-Gap Feedback
- Edit education, experience, and skills; upload PDF resumes (validated `application/pdf`, max 5 MB).
- Search jobs by keyword and location with live **"Your match: XX%"** previews before applying.
- **My Applications** displays status (`PENDING` / `ACCEPTED` / `REJECTED`) and missing skills with direct **"Take quiz"** links.

### 4. Admin Portal (`/admin`)
- Platform-wide KPI cards (Accounts, Seekers, Employers, Jobs, Applications, Verified Skills).
- Full account & profile management (search, role filter, create account, edit profile, reset password, view PDF resumes, delete account) and job moderation.

### 5. Security & Authentication
- Stateless **JWT (HS256, 24h expiry)** + **BCrypt** password hashing.
- Role-based access control (`SEEKER`, `EMPLOYER`, `ADMIN`) enforced at both Spring Security (`SecurityFilterChain` + `@PreAuthorize`) and React Router levels.
- Show/hide password toggle on login, registration, and admin password fields.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend (`/backend`)** | Java 23, Spring Boot 3.4.5, Spring Web, Spring Security, Spring Data JPA, Hibernate, Jakarta Validation, JJWT 0.12.6, Maven |
| **Frontend (`/frontend`)** | React 18, Vite 6, Tailwind CSS 3, React Router v6, Axios, Lucide React, Recharts |
| **Database** | PostgreSQL 16 (`smart_job_portal`) |

---

## Project Structure

```text
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/smartjobportal/
│       │   ├── config/         # SecurityConfig, JwtService, JwtAuthenticationFilter, DataSeeder
│       │   ├── controller/     # Auth, Profile, Job, Skill, Application, Insights, Admin
│       │   ├── dto/            # Request/Response records with Jakarta validation
│       │   ├── entity/         # User, Job, Application, SkillQuestion, SkillVerification
│       │   ├── exception/      # GlobalExceptionHandler & custom JSON error responses
│       │   ├── repository/     # Spring Data JPA repositories
│       │   └── service/        # Business logic & MatchingService
│       └── resources/
│           ├── application.properties
│           └── schema.sql
└── frontend/
    ├── package.json
    └── src/
        ├── api/axios.js        # JWT interceptor & 401 auto-logout
        ├── components/         # Navbar, ProtectedRoute, SkillEvaluationModal, SkillQuizModal
        ├── context/            # AuthContext
        ├── pages/              # LoginPage, RegisterPage, SeekerDashboard, EmployerDashboard, AdminDashboard
        └── utils/              # Date formatting helpers
```

---

## Local Setup & Running

### Prerequisites
- Java 21+ (configured for Java 23)
- Maven 3.9+
- Node.js 18+ & npm
- PostgreSQL 16 with database `smart_job_portal` (`postgres` / `postgres` by default, configurable via `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`)

### 1. Start the Backend
```bash
cd backend
mvn spring-boot:run
```
Backend runs on `http://localhost:8080`. On startup, `schema.sql` initializes tables and `DataSeeder` seeds 30 skill quiz questions and the default admin account (`admin@smartjobportal.com` / `Admin@1234`).

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.
