# Library Management System

An academic full-stack web application designed to manage library book records, book issuing, and return entries along with basic user login functionality.

## ✨ Key Features

* Add, update, view, and delete book inventory records
* Track book issuing and return entries
* Basic user login and session flow
* RESTful API backend connected with a PostgreSQL database and React frontend

## 🛠️ Tech Stack

* **Backend:** Java, Spring Boot (REST APIs)
* **Frontend:** React, Vite, Tailwind CSS
* **Database:** PostgreSQL
* **Tools:** Git, GitHub, Postman

## 🚀 How to Run Locally

### 1. Database Setup
* Create a PostgreSQL database and update the connection properties in `backend/src/main/resources/application.properties`.

### 2. Run Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run
