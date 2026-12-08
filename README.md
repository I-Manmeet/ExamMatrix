# ExamMatrix

Clash-free exam seating, invigilator duties and a student seat finder for universities.

A university admin uploads students, subjects, halls and invigilators. ExamMatrix schedules exams without clashes, seats students so that no two students with the same subject sit next to each other (front, back, left or right), assigns invigilators to every hall, and lets each student find their seat in seconds.

---

## Repository structure

| Folder | Evaluation | What it is |
|---|---|---|
| [`CE1/`](CE1) | CE1 | The first version: HTML, CSS and vanilla JavaScript pages. They save and load data through the API in `CE2/`. |
| [`CE2/`](CE2) | CE2 | The backend: Node.js, Express 5 and MongoDB, organised as MVC (models, controllers, routes). Every API endpoint lives here. |
| [`FE/`](FE) | FE | The React frontend: the CE1 project converted to React with Vite, React Router, Axios, Context API and Tailwind CSS. |

```
ExamMatrix/
├── CE1/                    vanilla HTML / CSS / JS
│   ├── css/
│   ├── js/
│   └── *.html              login, register, dashboard, createExam, seating, assign, hallDuty, reports ...
├── CE2/                    Express + MongoDB (MVC)
│   ├── config/             database connection
│   ├── models/             Mongoose schemas (Model)
│   ├── controllers/        request logic (Controller)
│   ├── routes/             URL → controller
│   ├── middleware/         auth (JWT), roles, errors
│   ├── utils/              seating solver, validation, email
│   ├── sample-data/        demo CSV files to upload
│   ├── tests/
│   ├── server.js
│   └── .env.example
├── FE/                     React (View)
│   ├── src/
│   │   ├── api/            Axios client + interceptors
│   │   ├── context/        AuthContext (login state, JWT)
│   │   ├── components/     shared UI (SeatGrid, ProtectedRoute, ...)
│   │   ├── layouts/        Public, Admin and Invigilator layouts
│   │   ├── pages/          public, admin and invigilator pages
│   │   ├── hooks/ utils/
│   │   └── styles/main.css Tailwind + theme colours
│   ├── index.html
│   └── vite.config.js
└── README.md
```

---

## Features

**University admin**
- Register a university, verify the email, log in, reset a forgotten password
- Upload halls, subjects, students and invigilators (CSV / Excel) with a preview before saving
- Create an exam: subjects and halls that would clash are locked, with the reason shown. Exams can't be created in the past or in a slot that has already started
- Automatic seating: no two same-subject students are adjacent
- Assign invigilators automatically or by hand. Invigilators who break a rule (for example, teaching that subject) are greyed out with the reason
- Timetable as a month calendar
- Exam report: attendance per hall, absent students, incidents

**Invigilator**
- My Duties: every hall they are assigned to
- Hall Duty: seat grid, mark attendance, report incidents (only on the exam day)

**Student**
- Find My Seat on the home page with the university ID and roll number. No login needed

---

## Tech stack

| Part | Technologies |
|---|---|
| CE1 | HTML5, CSS3, vanilla JavaScript (`fetch`) |
| CE2 | Node.js, Express 5, MongoDB + Mongoose, JWT, bcrypt, Helmet, CORS, Multer, Nodemailer, xlsx |
| FE | React, Vite, React Router, Axios, Context API, Tailwind CSS v4 |

### React concepts used (FE)
- **Components and props:** shared pieces such as `SeatGrid`, `Field`, `AuthCard`, `Spinner`, `Message`
- **useState and controlled forms:** login, register, create exam, with validation and error messages
- **useEffect and API calls:** every page loads its data from the API, with loading and error states, and ignores replies that arrive after the page has changed
- **React Router:** `BrowserRouter`, nested routes, layouts with `<Outlet />`, URL params (`/admin/exams/:examId/seating`)
- **Context API:** `AuthContext` shares the logged-in user across the app
- **Protected routes:** admins and invigilators can only open their own pages
- **Axios interceptors:** add the JWT to every request, and send the user back to login when the session expires
- **Tailwind CSS:** every page is styled with Tailwind classes and a shared colour theme

---

## Running locally

You need Node.js 20+ and a MongoDB database (local or MongoDB Atlas).

**1. Backend (CE2)**
```bash
cd CE2
cp .env.example .env      # then fill in the values
npm install
npm run dev               # http://localhost:5001
```

Main `.env` values:

| Key | Example |
|---|---|
| `MONGO_URI` | your MongoDB connection string |
| `JWT_SECRET` | any long random text |
| `FRONTEND_URL` | `http://localhost:5173` |
| `PORT` | `5001` |

**2. React frontend (FE)**, in a second terminal
```bash
cd FE
npm install
npm run dev               # http://localhost:5173
```

**3. Vanilla version (CE1, optional)**
Open `CE1/index.html` with VS Code Live Server (port 5500). The backend must be running.

**Demo data:** log in as an admin, open **Upload**, and upload the files in `CE2/sample-data/demo/` in this order: halls → subjects → students → invigilators.

---

## Main API endpoints (CE2)

All replies are `{ "data": ... }` on success or `{ "error": "..." }` on failure.

| Method | Endpoint | Who | What |
|---|---|---|---|
| POST | `/api/universities` | public | register a university |
| POST | `/api/auth/login` | public | log in, returns a JWT |
| GET | `/api/public/seat` | public | Find My Seat |
| POST | `/api/uploads/...` | admin | upload halls, subjects, students, invigilators |
| GET | `/api/exams` | admin | list exams |
| GET | `/api/exams/options` | admin | what Create Exam can pick for a date and slot |
| POST | `/api/exams/check` | admin | run every check without saving |
| POST | `/api/exams` | admin | create an exam and its seat map |
| GET | `/api/exams/:examId` | admin | one exam with its seats |
| DELETE | `/api/exams/:examId` | admin | delete an exam |
| GET / POST / PUT / DELETE | `/api/exams/:examId/duties` | admin | invigilator duties (auto, swap, clear) |
| PUT | `/api/exams/:examId/hall/attendance` | invigilator | mark present / absent |
| POST | `/api/exams/:examId/hall/incidents` | invigilator | report an incident |
| GET | `/api/reports/:examId` | admin | exam report |

---

## Team

| Member | Phase 3 (React) |
|---|---|
| Manmeet | Shared base (routing, layouts, AuthContext, Axios client, protected routes, Tailwind theme), Home + Find My Seat, all auth pages, Assign Invigilators, My Duties, Hall Duty, Timetable calendar |
| Jiya | Backend URLs, CORS and deployment, Upload, Dashboard, Timetable, Report, SeatGrid + Seating improvements |
| Anupam | Create Exam, Seating |
