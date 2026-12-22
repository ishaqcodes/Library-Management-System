# 📚 SmartLib - Modern Library Management System

**SmartLib** ek full-stack, multi-tenant Library Management System hai jise educational institutions ke liye design kiya gaya hai. Isme automated email reminders, secure JWT authentication, aur college-level data isolation jaise advance features hain.

---

## ✨ Key Features

- **🏢 Multi-Tenancy:** Ek hi system par multiple colleges register ho sakte hain. Har college ka data dusre se isolated rehta hai.
- **🔒 JWT Security:** Stateless authentication use karta hai for high security.
- **📩 OTP Verification:** Registration ke waqt Email par 6-digit OTP verification logic.
- **⏰ Automated Schedulers:** Har roz subah 9 baje students ko unki return due dates ke liye automatic email reminders jaate hain.
- **📊 Admin Dashboard:** Books add karna, issue karna, returns handle karna aur library stats dekhne ke liye powerful panel.
- **👨‍🎓 Student Portal:** Students apni borrowed books ki history aur return dates track kar sakte hain.

---

## 🛠️ Tech Stack

### Frontend

- **React.js** (Functional Components & Hooks)
- **Tailwind CSS** (Modern UI Styling)
- **Lucide React** (Icons)
- **Axios** (API Requests)
- **React Hot Toast** (Notifications)

### Backend

- **Spring Boot 3.x**
- **Spring Security** (Authentication & Authorization)
- **Spring Data JPA** (Database Operations)
- **Java 21**
- **PostgreSQL** (Relational Database)
- **JJWT** (Token-based security)

---

## 🚀 Installation & Setup

### 1. Database Setup

- Install PostgreSQL.
- Create a database named `smartlib_db`.
- **Note:** Default port used in this project is `5434`.

### 2. Backend Configuration

`src/main/resources/application.properties` file mein apni details update karein:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5434/smartlib_db
spring.datasource.username=postgres
spring.datasource.password=your_password

# SMTP Settings for OTP & Reminders
spring.mail.username=your_email@gmail.com
spring.mail.password=your_gmail_app_password
```
