import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// --- AUTH PAGES ---
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// --- ADMIN & MANAGEMENT PAGES ---
import Home from "./pages/dashboard/Home";
import AddCollege from "./pages/admin/AddCollege";

// --- BOOK MANAGEMENT ---
import AddBook from "./pages/books/AddBook";
import BookList from "./pages/books/BookList";
import IssueBook from "./pages/books/IssueBook";
import IssuedBooks from "./pages/books/IssuedBooks";

// --- STUDENT MANAGEMENT ---
import AddStudent from "./pages/students/AddStudent";
import Students from "./pages/students/Students";

// --- STUDENT PORTAL ---
import StudentDashboard from "./pages/dashboard/StudentDashboard";

/**
 * ProtectedRoute Wrapper
 * Checks if a valid user session exists in local storage.
 * Redirects to /login if the session is missing.
 */
const ProtectedRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user || !user.token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <BrowserRouter>
      {/* Global Notification System */}
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '12px',
            background: '#333',
            color: '#fff',
          },
        }}
      />

      <Routes>
        {/* --- PUBLIC ROUTES --- */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Special Route for Institution Setup */}
        <Route path="/super-admin" element={<AddCollege />} />

        {/* --- ADMIN PROTECTED ROUTES --- */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute><Home /></ProtectedRoute>}
        />
        <Route
          path="/add-book"
          element={<ProtectedRoute><AddBook /></ProtectedRoute>}
        />
        <Route
          path="/books"
          element={<ProtectedRoute><BookList /></ProtectedRoute>}
        />
        <Route
          path="/issue-book"
          element={<ProtectedRoute><IssueBook /></ProtectedRoute>}
        />
        <Route
          path="/issued-books"
          element={<ProtectedRoute><IssuedBooks /></ProtectedRoute>}
        />
        <Route
          path="/add-student"
          element={<ProtectedRoute><AddStudent /></ProtectedRoute>}
        />
        <Route
          path="/students"
          element={<ProtectedRoute><Students /></ProtectedRoute>}
        />

        {/* --- STUDENT PROTECTED ROUTES --- */}
        <Route
          path="/student-dashboard"
          element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>}
        />

        {/* --- FALLBACK ROUTE --- */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;