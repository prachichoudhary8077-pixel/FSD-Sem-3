# Smart Campus — Final FSD Project
Created by Prachi Choudhary · ABES Engineering College

## What's included
- Shared fixed animated galaxy background, responsive glass UI, interactive 3D cards and light/dark switch across every page.
- Separate admin, teacher and student login with role-checked APIs.
- Admin: student and teacher account management; CSV import (Excel Save As CSV UTF-8); class/subject allocation; PDF, faculty, campus, notice and academic calendar management.
- Teacher: profile, photo and cabin; allocated classes; assignment PDFs with deadlines; submission counts, pending/submitted roster, download solutions; subject attendance and marks.
- Student: personal profile, informational digital ID, attendance/CGPA, subject records, class-scoped PDF downloads, assignment submission/resubmission and status, notices/calendar.
- Faculty directory and interactive schematic campus map. Clubs, complaints and smart search modules are no longer available.
- Existing Student, Admin, CampusContent and AcademicPDF collection names and compatible fields retained; new teacher, submission and subject-record collections are created automatically.

## Run on Windows with your existing project database (recommended)
1. Extract this ZIP into a NEW folder and open it in VS Code. Keep the previous project and database as backup until the new version works.
2. Copy the private `.env` file from the OLD Backend folder to the NEW Backend folder. Do not share it, commit it, or put it in your submitted ZIP. Using the same MONGO_URI keeps your existing student and admin data.
3. If using local MongoDB, start the MongoDB service. If using Atlas, make sure its connection is available. Compass and Postman do not need to stay open.
4. Open a terminal in the extracted project folder (Node.js 22+ recommended):

       cd Backend
       npm ci
       npm start

5. Open http://127.0.0.1:5000 in Chrome (or the PORT in your .env). Use the existing admin login. Do not use VS Code Live Server. Keep this terminal running; Ctrl+C stops it. Stop any older project server using the same port first.

## If you do NOT have your old .env
The setup below uses local MongoDB (default database smart_campus_db). Start MongoDB before provisioning.

       cd Backend
       npm ci
       node setup.js
       node createAdmin.js
       npm start

Enter a unique password with at least 12 characters when setup.js asks. The new admin email is admin@example.com. If that admin already exists in the selected DB and you need to change its password, run node resetAdminPassword.js before npm start. That changes the existing account's password, so use it only when needed. For Atlas, configure your own private MONGO_URI in .env before creating the admin. Never paste credentials into public files or chats.

## Demo checklist
1. Admin Login → Manage Students → add a demo student, or Bulk CSV Upload → import sample_students.csv from the project root. CSV example accounts:
   - DEMO001 / DemoOnly-Student-001! (CSE-DS, Semester 3, section A)
   - DEMO002 / DemoOnly-Student-002! (CSE, Semester 3, section B)
   These are public demo-only credentials. Do not use them with real student records. If the same admission number is already in the database, use that account's own password.
2. Admin → Manage Teachers → create a teacher with Faculty ID FAC001 and a unique 12+ character password. Enter assigned classes, one line per class, as:
   
       CSE-DS,3,A,Data Structures
       CSE-DS,3,B,Operating Systems
   
   A teacher's roster comes from students with the matching branch, semester and section. Admin assigns classes intentionally so teachers cannot access arbitrary student records.
3. Logout. Teacher Login → FAC001 + the password you chose → My Profile (optional photo) → My Classes. Select CSE-DS / 3 / A / Data Structures. Publish an assignment PDF (max 10 MB); enter its title and deadline. It should appear in the table with a submission count and pending count.
4. Logout. Student Login → DEMO001 + demo password (or use your created student). Open Assignments, download the assignment and submit a solution PDF. The card shows Submitted or Late submitted and a time. The student can download or replace their solution.
5. Logout. Teacher Login → My Classes → select the same class → Submissions. The count updates, and the report shows who submitted or is pending. Download the solution. Edit performance for the student, then verify Subject Performance in the student portal.
6. Admin → Academic PDFs & Submissions: publish timetable, assignment or public result notice for a matching class. Use ALL for all sections in a branch/semester. Do not upload private individual results as a class-wide PDF.
7. Admin → Notices, Faculty Directory, Campus Information and Academic Calendar: publish test entries and check corresponding pages.

## Verification and limits
JavaScript syntax checked. Main Express API flow tested with in-memory mock models: three logins, teacher class permissions, student access isolation, assignment upload/download, student submission, teacher count/report and solution download, performance records and static pages. The test environment did not provide a working Chromium executable or live MongoDB, so complete browser and actual MongoDB checks must be done on your laptop using the checklist above. No real student data or private credentials included.

Local FSD demonstration, not a production-ready college system. Before real deployment, obtain institutional authorization and conduct privacy/security review; add HTTPS, persistent rate limiting, audit trails, account recovery/password change, backup and restore, retention controls, load testing and malware scanning for uploads. Use demo data until approved. JWT sessions expire after one hour. Faculty data shown publicly should be approved for publication. Map is schematic, not an official building/location survey. Student ID is informational, not an official credential. Removed features' legacy DB records are NOT deleted by this update. 
