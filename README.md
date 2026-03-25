# Cricket Tournament Management (Local Version)

A web application to manage cricket teams and match schedules.

## 🚀 Features
- **Registration**: Users can register with their Full Name and Team Name.
- **Admin Portal**: Admins (Login: `admin@admin.com` / `admin123`) can manage teams and schedule matches.
- **Live Dashboard**: View Live, Upcoming, and Completed matches.
- **Demo Data**: Pre-seeded with famous teams and players.

---

## 🛠️ Local Setup Guide

1. **Database Setup**:
   - Install **XAMPP** or **MariaDB** if not already installed.
   - Run the SQL script [`backend/database.sql`](./backend/database.sql) in your MySQL/MariaDB client to create the tables.
   - Update [`backend/.env`](./backend/.env) with your database credentials.

2. **Backend Setup**:
   - Open your terminal in the `backend` folder.
   - Run `npm install` to install dependencies.
   - Run `npm run seed` to populate the database with demo matches and teams.
   - Run `npm start` to start the server on port 5000.

3. **Frontend Setup**:
   - Open [`frontend/index.html`](./frontend/index.html) in your browser.
   - Make sure the backend server (Port 5000) is running.

---

## 🔑 Login Details
- **Admin**: `admin@admin.com` / `admin123`
- **Demo Users**: (Password: `user123`)
  - `msd@csk.com`
  - `rohit@mi.com`
  - `virat@rcb.com`

---

## 🐞 Troubleshooting
- **Cannot Register**: Ensure your MySQL server is running and the `.env` file has correct credentials. Check if port 5000 is available.
- **Matches not showing**: Run `npm run seed` in the `backend` folder to add demo data.
