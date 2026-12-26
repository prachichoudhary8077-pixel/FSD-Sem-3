# Student Record Manager (MongoDB + Express)

A lightweight full-stack CRUD application built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)** featuring a dark glassmorphic UI with a softly glowing Doraemon-inspired SVG theme.

## Folder Structure

```text
student-record-manager/
├── config/
│   └── db.js
├── models/
│   └── Student.js
├── routes/
│   └── studentRoutes.js
├── public/
│   └── index.html
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Setup & Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the root directory (copy from `.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/studentDB
   ```
   *(Make sure MongoDB is running locally, or replace `MONGO_URI` with your MongoDB Atlas connection string.)*
3. Start the server:
   ```bash
   npm start
   ```
4. Open `http://localhost:5000` in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/students` | Fetch all students (supports `?search=` query) |
| `POST` | `/api/students` | Add a new student record |
| `PUT` | `/api/students/:id` | Update an existing student record |
| `DELETE` | `/api/students/:id` | Delete a student record |

## Tech Stack
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB
- **Frontend:** HTML, Tailwind CSS, Vanilla JavaScript
