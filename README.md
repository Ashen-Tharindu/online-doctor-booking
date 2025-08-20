# Doctor Booking System (MVC) – Node + React

## Stack
- Backend: Node.js, Express, Sequelize (MySQL)
- Frontend: React (Axios), Tailwind/Bootstrap optional
- Auth: JWT (via server/middleware/auth.js)
- Email: Nodemailer (see utils/emailService.js)

## Setup

### 1) Database
- Install MySQL and create database `doctor_booking_dev`.
- Update `server/config/config.json` with your MySQL user/password.

### 2) Backend
```bash
cd server
npm install
# If using sequelize-cli:
# npx sequelize-cli db:migrate
# (optional) npx sequelize-cli db:seed:all
npm start
