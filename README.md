<div align="center">
  <img src="public/favicon.svg" width="72" height="72" alt="MCD HRMS" />
  <h1>MCD Workforce Accountability (HRMS)</h1>
  <p><strong>Role-based workforce management portal for the Municipal Corporation of Delhi.</strong></p>
  <p>Built with React 18, Vite, Bootstrap 5, Lucide icons, and a self-contained <code>localStorage</code> demo backend (no Firebase required).</p>
  <p>
    <a href="./PROJECT_DOCUMENTATION.md"><strong>Project Docs</strong></a>
    &nbsp;&middot;&nbsp;
    <a href="./FIREBASE_SETUP.md"><strong>Legacy Firebase Notes</strong></a>
  </p>
</div>

---

## Architecture & Role Boundaries

```mermaid
flowchart TD
    AUTH[Local Demo Sign-In] --> ROLE{localStorage users role}
    ROLE -->|admin| ADMIN[Full Console: Staff, Attendance, Tasks, Payroll, Performance, Leaves, Transfers, Grievances, Recruitment, Settings]
    ROLE -->|hr| HR[HR Console: Staff, Attendance, Recruitment, Performance, Requests, Self-Service]
    ROLE -->|employee| EMP[Self-Service: Attendance History, My Tasks, My Salary, Performance, Leave Requests, Transfers, Grievances]
    PUBLIC[Public Portals - No Sign-In] --> CAREERS[MCD Careers & Applications]
    PUBLIC --> COMPLAINT[Public Grievance Redressal]
```

Access control and demo persistence run entirely in the browser ([`src/App.jsx`](src/App.jsx), [`src/backend.js`](src/backend.js), and [`src/firebase.js`](src/firebase.js) shim). No external database, API key, or Firebase project is required.

---

## Features by Module

- **Dashboard** (`src/pages/Dashboard.jsx`): Admin/HR staff headcount, department distribution bars, and governance indicators; employee salary summary, attendance counts, and ID profile modal.
- **Employees** (`src/pages/Employees.jsx`): Live directory search, employee account creation/editing/deletion, demo credential lookup, and one-click demo seeding (`src/utils/SeedData.js`).
- **Attendance** (`src/pages/Attendance.jsx`): Date-indexed ward-level Present / Absent / Leave marking and resets for supervisors, plus personal attendance history for employees.
- **Deployments & Tasks** (`src/pages/Tasks.jsx`): Admin task assignment with due timestamps and instructions; employee status updates (`In Progress`, `Completed`) with notes.
- **Payroll & Performance** (`src/pages/Payroll.jsx`, `src/pages/Performance.jsx`): Basic + DA + HRA compensation editing and annual package view; 1–5 performance ratings and written feedback.
- **Leave Administration** (`src/pages/LeavesAdmin.jsx`, `LeaveTypes.jsx`, `ApplyLeave.jsx`, `MyLeaves.jsx`): Configurable leave categories, employee leave applications, and admin approval/rejection with notes.
- **Transfers & Grievances** (`src/pages/Transfers.jsx`, `src/pages/Grievances.jsx`, `src/pages/PublicComplaint.jsx`): Inter-departmental transfer workflow, category-filtered internal complaints, and unauthenticated public citizen grievance submission.
- **Recruitment** (`src/pages/Recruitment/JobPostings.jsx`, `Careers.jsx`, `Applications.jsx`): Job posting management, public career listings, and candidate application review.

---

## Test Credentials

Use the pre-configured demo accounts to test each role:

| Role | Name | Department | Emp ID | Email | Password |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Administrator** | Admin User | Admin | `MCD000` | `admin@mcd.in` | `demo123` |
| **HR Manager** | Sonia Sharma | HR | `MCD002` | `sonia@mcd.in` | `demo123` |
| **Employee** | Raj Kumar | IT | `MCD001` | `raj@mcd.in` | `demo123` |
| **Employee** | Amit Singh | Finance | `MCD003` | `amit@mcd.in` | `demo123` |
| **Employee** | Priya Gupta | IT | `MCD004` | `priya@mcd.in` | `demo123` |
| **Employee** | Vikram Patel | Admin | `MCD005` | `vikram@mcd.in` | `demo123` |

When signed in as an administrator or HR manager, **Seed demo data** on the **Employees** page resets the local browser demo store cleanly.

---

## Deployment

Hosted automatically via **GitHub Pages** ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)) on pushes to `main`. The legacy Firebase project (`mcd-hrms`) has been retired.

To enable Pages on a fork/repo: **Settings → Pages → Source: GitHub Actions**.

---

## Run Locally

Requires **Node.js 20+**.

```bash
git clone https://github.com/VanguardLogic/mcd-hrms.git
cd mcd-hrms
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run lint` | Run ESLint with `--max-warnings 0` |
| `npm run lint:fix` | Auto-fix ESLint issues |
| `npm run build` | Build production bundle into `dist/` |
| `npm run check` | Run full lint + production build verification |
| `npm run preview` | Preview production build locally |
| `npm run deploy` | Build and deploy to Firebase Hosting |

---

## CI & Automation

- **GitHub Pages** ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)): Builds and publishes `dist/` automatically on pushes to `main`.
- **Continuous Integration** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)): Runs `npm ci`, `npm run lint`, and `npm run build` on pushes and pull requests to `main`.
- **Maintenance** ([`.github/workflows/maintenance.yml`](.github/workflows/maintenance.yml)): Weekly build verification, `npm audit`, and stale issue/PR housekeeping.

---

## Team

- **Kuber Bassi** | Lead Developer (UI/UX, Firebase architecture, documentation)
- **Smarth Sharma** | Frontend development and UI logic
- **Akshara & Bhaskar** | QA, testing, and strategy
