# Expense Manager

A small full-stack MERN application for tracking personal expenses. Users can add expenses, filter them by category, delete them, and see an overall total with a per-category breakdown.

**Problem it solves:** people lose track of where their money goes. This app gives a quick way to log spending and see totals by category at a glance.

**Repository:** https://github.com/rahulsharma8811/expense-manager

---

## Features

- Add an expense with title, amount, category, date and an optional note
- List expenses, newest first
- Filter the list by category
- Delete an expense
- Summary card with the overall total and per-category totals (MongoDB `$group` aggregation)
- Validation on both the frontend and the backend
- Clear error messages, including when the backend is unreachable (form values are kept so nothing is lost)
- Responsive, minimal UI (plain CSS, no UI library)

## Technologies Used

| Layer | Technology |
|-------|-----------|
| Database | MongoDB Atlas, Mongoose |
| Backend | Node.js, Express.js, cors, dotenv |
| Frontend | React (Vite), axios |
| Testing | Jest, Supertest, Thunder Client (manual API testing) |
| AI tool | Code0 VS Code extension |

## Application Architecture

```
expense-manager/
├── server/
│   ├── controllers/expenseController.js   # request handling and business logic
│   ├── middleware/errorHandler.js         # central error handler, returns { message }
│   ├── models/Expense.js                  # Mongoose schema and validation
│   ├── routes/expenseRoutes.js            # route definitions
│   ├── tests/expense.test.js              # Supertest API tests
│   ├── app.js                             # Express app (no listen, so it can be tested)
│   └── server.js                          # connects to MongoDB, then starts the server
├── client/
│   └── src/
│       ├── api/expenseApi.js              # axios wrapper
│       ├── components/                    # ExpenseForm, ExpenseList, CategoryFilter, Summary
│       ├── pages/Dashboard.jsx            # state, data loading, error handling
│       └── App.jsx
└── README.md
```

**Flow:** React components call `expenseApi.js` (axios) → Express routes → controller → Mongoose model → MongoDB Atlas. Errors from any layer reach the central `errorHandler` middleware and come back as `{ message }` with a suitable status code.

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/expenses` | Create an expense |
| GET | `/api/expenses?category=Food` | List expenses (optional category filter) |
| GET | `/api/expenses/summary` | Total per category |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

Status codes: `201` created, `200` success, `400` validation error or invalid id, `404` expense not found, `500` server error.

### Data Model

| Field | Type | Rules |
|-------|------|-------|
| title | String | required, trimmed, max 100 characters |
| amount | Number | required, min 0.01 |
| category | String | required, one of Food, Transport, Bills, Shopping, Health, Other |
| date | Date | defaults to now |
| note | String | optional, trimmed, max 300 characters |

Timestamps (`createdAt`, `updatedAt`) are added automatically.

## Setup and Installation

**Prerequisites:** Node.js (LTS), Git, and a free MongoDB Atlas cluster.

```bash
git clone https://github.com/rahulsharma8811/expense-manager.git
cd expense-manager

# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### Environment variables

Create `server/.env` (see `server/.env.example`):

```
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

In Atlas, create a database user and add your IP (or `0.0.0.0/0` for development) under Network Access. Use a password without special characters, or URL-encode it. Never commit `.env`.

## Running the Application

Use two terminals.

```bash
# Terminal 1: backend (http://localhost:5000)
cd server
npm run dev
```

You should see `MongoDB connected` and `Server running on port 5000`.

```bash
# Terminal 2: frontend (http://localhost:5173)
cd client
npm run dev
```

Open http://localhost:5173.

### Run the tests

```bash
cd server
npm test
```

## Testing

### Automated (Jest + Supertest)

`app.js` exports the Express app without connecting to a database, and the Expense model is mocked, so the tests never touch real data. Result: **17 tests passing across 3 suites** (API endpoints, controller, error handler).

Covered cases include: valid create (201), negative amount (400), invalid category (400), missing title (400), list (200), summary (200) and delete with an invalid id (400).

### Manual API testing (Thunder Client)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 1 | POST valid expense | 201 | Passed |
| 2 | POST negative amount | 400 | Passed |
| 3 | POST invalid category | 400 | Passed |
| 4 | POST missing title | 400 | Passed |
| 5 | GET list and `?category=` filter | 200 | Passed |
| 6 | GET summary | 200, totals per category | Passed |
| 7 | PUT update | 200, updated expense | Passed |
| 8 | DELETE invalid id / unknown id | 400 / 404 | Passed |
| 9 | DELETE valid id | 200, removed from list | Passed |

### Manual UI testing

- Add, delete and filter update the list and summary without a manual refresh
- Empty title and zero or negative amount show error messages under the fields
- With the backend stopped, the form shows an error, keeps the entered values, and the page does not crash; after restarting the server, saving works again

## Screenshots

| Dashboard | Validation error |
|-----------|------------------|
| ![Dashboard](screenshots/20_Frontend_dashboard.png) | ![Validation](screenshots/22_Validation_Error.png) |

| Backend unreachable | Tests passing |
|---------------------|---------------|
| ![Network error](screenshots/21_Network_Error.png) | ![Tests](screenshots/12_tests.png) |

## AI Development Experience (Code0)

I used the Code0 VS Code extension (running on GitHub Copilot CLI) for first drafts and refactors, then read, ran and tested everything myself. Code0 needed GitHub Copilot CLI installed and signed in before it would work, which I set up first.

### 1. Express server and MongoDB connection
- **Asked:** to create `server.js` with Express, cors, express.json, dotenv and a Mongoose connection using `MONGO_URI`.
- **How it helped:** produced the boilerplate quickly.
- **I verified:** read each section (the server starts listening only after the database connects, and exits on failure), ran it, and confirmed both log messages. I also confirmed `.env` was not in the commit.
- **Outcome:** working server connected to Atlas.

### 2. Expense model, API routes and error handling
- **Asked:** for the Mongoose model, CRUD controller and routes, a `$group` summary route, and a central error handler.
- **Problem I hit:** the Tasks feature reported the project was not checked out. I diagnosed it and continued with Chat instead.
- **I verified:** checked the schema rules, that `/summary` is declared before `/:id`, and ran the 9 Thunder Client tests above, including invalid and unknown ids.
- **Outcome:** a working, validated API.

### 3. API wrapper, form and dashboard
- **Asked:** for an axios wrapper, an `ExpenseForm` with validation, `ExpenseList`, `CategoryFilter`, `Summary`, and a `Dashboard` with loading and error states.
- **I verified:** reviewed the generated code, checked amounts are converted to numbers and titles trimmed, and tested add, delete and filter in the browser. I stopped the backend to confirm the error state works and form values are kept.
- **Outcome:** a working dashboard that refreshes the list and summary after each change.

### 4. UI styling and layout fix
- **Asked:** for a minimal, responsive stylesheet in plain CSS.
- **I verified:** checked readability and layout at desktop and phone widths. I noticed the Add button stretched to the height of the Note field because grid items stretch by default, and asked for a targeted fix, and the button is now compact and aligned under the form.
- **Outcome:** a clean, readable interface.

### 5. Refactor for testability and automated tests
- **Asked:** to split `app.js` (app setup) from `server.js` (database and listen), then write Jest and Supertest tests with the Expense model mocked.
- **How it helped:** it also added controller and error-handler unit tests, giving 17 tests in total.
- **I verified:** the server still starts after the refactor, all 17 tests pass, and all 17 tests pass.
- **Outcome:** repeatable tests that do not depend on the real database.

## Known Limitations

- No user accounts or authentication; all expenses are shared in one collection
- The API supports updating an expense (`PUT`), but the UI has no edit screen yet
- No pagination; the list loads all expenses
- No month or date-range filter, only category
- CORS is open to all origins, which is fine for development but should be restricted in production
- Tests mock the database model, so schema rules are verified manually through the API rather than in automated tests
- Not deployed; runs locally only

## Future Improvements

Edit expenses in the UI, month filter, charts, authentication, and deployment.

## Author

Rahul Sharma, [github.com/rahulsharma8811](https://github.com/rahulsharma8811)
