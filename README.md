# Full Stack Development (FSD) — Lab Experiments

Repository containing all lab experiments (Experiments 1 to 10) covering Node.js core modules, HTTP/Express servers, GraphQL, MongoDB CRUD, REST APIs, and GitHub workflow.

## Tech Stack
- **Runtime:** Node.js
- **Backend / API:** Express.js, GraphQL (`express-graphql`)
- **Database:** MongoDB (Local / MongoDB Atlas)
- **Version Control:** Git & GitHub

## Folder Structure
```text
FSD Workshop-1/
├── Exp1/                  # EventEmitter, DOM-like events & Event Loop
├── Exp2(FS Moudule)/      # CRUD operations on files using fs module
├── Exp3/                  # Basic HTTP server
├── Experiment 4/          # GraphQL API using express-graphql
├── Exp5/                  # GET, POST, PUT, DELETE routes in Node.js
├── Exp6/                  # Express.js server serving HTML files
├── Experiment7/           # MongoDB setup (studentDB & students collection)
├── Experiment 8/          # MongoDB CRUD queries
├── Exp9/                  # REST API using Express and MongoDB
├── Exp 10/                # GitHub submission setup
├── Assignment/
├── Lab/
├── Practical/
├── Smart Campus Project/
├── Student/
├── .gitignore
└── README.md
```

## Experiments Overview
| Exp. | Topic / Summary | Key Concepts |
| :--- | :--- | :--- |
| 1 | EventEmitter, DOM-like events & event loop | `EventEmitter`, `setTimeout`, `setImmediate`, `process.nextTick` |
| 2 | File CRUD operations | `fs` module |
| 3 | Basic HTTP server | `http.createServer()`, headers, status codes |
| 4 | GraphQL API | `express-graphql` / GraphQL schema |
| 5 | CRUD routes in Node.js | `GET`, `POST`, `PUT`, `DELETE` |
| 6 | Express server with HTML routes | `/`, `/about`, `/contact` served via `fs` |
| 7 | MongoDB setup | `studentDB` database, `students` collection |
| 8 | MongoDB collection operations | Insert 5 records, age > 20 query, `$set` update, delete |
| 9 | Express + MongoDB REST API | `POST /students`, `GET /students`, `PUT /students/:id`, `DELETE /students/:id` |
| 10 | GitHub submission | Clean structure, `.gitignore`, `README.md` |

## Setup & Run
1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd "FSD Workshop-1"
   ```
2. Go to the experiment folder you want to run and install dependencies (if `package.json` is present):
   ```bash
   cd "<experiment-folder>"
   npm install
   ```
3. Run the server/script:
   ```bash
   node <filename>.js
   ```