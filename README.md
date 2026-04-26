# Full-Stack Restaurant Management System

A complete web application to manage a restaurant's daily operations including menus, orders, tables, and billing.

## Project Structure
- `/backend` - Node.js + Express backend providing REST APIs.
- `/frontend` - Vanilla JavaScript, HTML, CSS single-page style frontend.
- `/database` - MySQL schema and seed data.

## Prerequisites
- Node.js installed
- MySQL Server installed and running

## Setup Instructions

### 1. Database Setup
1. Open your MySQL client (e.g., MySQL Workbench, phpMyAdmin, or terminal).
2. Execute the script found in `database/schema.sql`.
   - This will create the `restaurant_db` database, necessary tables, and insert sample data (including an Admin login).

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Database Connection:
   - Open `backend/models/db.js`
   - Update the `password` field in the pool configuration to match your local MySQL root password.
4. Start the server:
   ```bash
   npm start
   ```
   - The backend will run on `http://localhost:5000`.

### 3. Frontend Setup
Since the frontend uses basic HTML/CSS/JS, you do not need to run a build server.
1. Simply open the `frontend/index.html` file in your web browser.
2. OR, if you use VS Code, use the "Live Server" extension to serve the `frontend` folder.

## Usage
1. Open the frontend and click **Login**.
2. Use the following credentials (from sample data):
   - **Email:** `admin@restro.com`
   - **Password:** `admin123`
3. In the **Dashboard**, use the sidebar to navigate between:
   - Dashboard Overview (Analytics)
   - Menu Management (Add/Delete items)
   - Order Management (Update status, Generate bills)
   - Table Reservations
   - Billing

Enjoy your new Restaurant Management System!
