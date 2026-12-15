
# SED-312 Advanced Web Engineering — Lab 09

## Project
Student Management application using React, Express.js, and MySQL. It implements Create, Read, Update, Delete, database-side email search, and MySQL indexes.

## Features
- Add a student (Create)
- Display all students (Read)
- Edit student details (Update)
- Delete a student (Delete)
- Search students by email using an API query parameter
- Success and error feedback in the React interface
- Parameterized SQL queries to reduce SQL injection risk
- MySQL indexes: `idx_email` and composite `idx_name_email`

## Requirements
- Node.js and npm
- MySQL Server

## 1. Database setup
Open MySQL CLI and run the SQL in `backend/schema.sql`, or run:

```sql
CREATE DATABASE IF NOT EXISTS advanced_crud_lab;
USE advanced_crud_lab;
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL
);
CREATE INDEX idx_email ON students(email);
CREATE INDEX idx_name_email ON students(name, email);
```

## 2. Backend setup
Open a terminal in the `backend` folder:

```bash
npm install
```
Copy `.env.example` to `.env`, then enter your actual MySQL password in `DB_PASSWORD`. If your MySQL root account has no password, leave it empty.

Start the API:

```bash
npm start
```

API runs at `http://localhost:3001`.

## 3. Frontend setup
Open a second terminal in the `frontend` folder:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## 4. Verify data and indexes in MySQL

```sql
USE advanced_crud_lab;
SELECT * FROM students;
SHOW INDEX FROM students;
```

## 5. Compare query plans
Run these queries separately and compare the `key` and `rows` columns in the output:

```sql
EXPLAIN SELECT * FROM students WHERE email = 'student@example.com';
EXPLAIN SELECT * FROM students WHERE name = 'Abdullah' AND email = 'student@example.com';
EXPLAIN SELECT * FROM students WHERE name = 'Abdullah';
```

The first query can use `idx_email`. The second can use the composite `idx_name_email`. The third can use the composite index's leftmost `name` prefix. The optimizer may choose a table scan for a very small table; this does not mean the index was created incorrectly.

For elapsed-time comparison, run representative queries on a realistically sized dataset and compare `EXPLAIN ANALYZE` where supported by your MySQL version. Tiny student tables are too small for reliable timing comparisons.

## API routes
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/students` | List all students |
| GET | `/api/students?email=abc` | Search email containing `abc` |
| POST | `/api/students` | Add student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |

## GitHub submission
From the project root:

```bash
git init
git add .
git commit -m "Complete Lab 09 student CRUD and MySQL indexing"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL.

## Scope note
The supplied lab tasks explicitly assess CRUD, email search, indexes, query-plan comparison, and feedback messages. Although the title mentions OAuth 2.0 and JWT, the provided task instructions do not define an authentication provider, login flow, or token requirements; this project does not claim to implement OAuth 2.0/JWT authentication.
=======
# lab-9-WEB
