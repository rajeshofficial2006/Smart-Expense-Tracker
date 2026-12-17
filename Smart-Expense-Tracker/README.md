# Smart Expense Tracker

A full-stack personal finance application for recording income and expenses, categorizing transactions, and viewing a monthly financial summary.

## Technology
- Frontend: React + Vite
- Backend: Java 17, Spring Boot 3, Spring Data JPA
- Database: MySQL 8

## Features
- Add, view, and delete income/expense transactions
- Categorize transactions
- Filter transactions by month
- Dashboard showing income, expenses, and balance
- Simple responsive interface

> This starter version is intended for learning and portfolio development. It does not yet include user accounts, password authentication, or multi-user data isolation.

## 1. Create the database
Open MySQL Workbench and run:

```sql
CREATE DATABASE smart_expense_tracker;
```

## 2. Configure the backend
Open `backend/src/main/resources/application.properties` and update the MySQL username and password.

Example:
```properties
spring.datasource.username=root
spring.datasource.password=your_password
```

## 3. Run the backend
From the `backend` folder:

```bash
mvn spring-boot:run
```

Backend runs at `http://localhost:8080`.

## 4. Run the frontend
Open another terminal in the `frontend` folder:

```bash
npm install
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

## API endpoints
- `GET /api/transactions?month=2026-12` — list transactions for a month
- `POST /api/transactions` — add a transaction
- `DELETE /api/transactions/{id}` — delete a transaction
- `GET /api/summary?month=2026-12` — monthly totals

Example POST body:
```json
{
  "title": "Part-time work",
  "amount": 2500,
  "type": "INCOME",
  "category": "Salary",
  "transactionDate": "2026-12-17",
  "note": "December income"
}
```

## Suggested next improvements
1. Add registration and login with Spring Security.
2. Add edit transaction functionality.
3. Add budget limits and alerts.
4. Add charts and downloadable monthly reports.
5. Add automated tests and deploy the application.
