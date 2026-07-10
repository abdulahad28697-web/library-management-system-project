import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";

import ProtectedRoute from "./components/ProtectedRoute";

// Lazy-load pages for performance / code-splitting
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Books = lazy(() => import("./pages/Books"));
const BookDetails = lazy(() => import("./pages/BookDetails"));
const AddBook = lazy(() => import("./pages/AddBook"));
const EditBook = lazy(() => import("./pages/EditBook"));
const Borrow = lazy(() => import("./pages/Borrow"));
const Users = lazy(() => import("./pages/Users"));
const Fines = lazy(() => import("./pages/Fines"));
const NotFound = lazy(() => import("./pages/NotFound"));

function LoadingFallback() {
  return (
    <div className="suspense-fallback">
      <span>Loading...</span>
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/books"
          element={
            <ProtectedRoute>
              <Books />
            </ProtectedRoute>
          }
        />

        <Route
          path="/books/:id"
          element={
            <ProtectedRoute>
              <BookDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/books/add"
          element={
            <ProtectedRoute allowedRoles={["LIBRARIAN"]}>
              <AddBook />
            </ProtectedRoute>
          }
        />

        <Route
          path="/books/edit/:id"
          element={
            <ProtectedRoute allowedRoles={["LIBRARIAN"]}>
              <EditBook />
            </ProtectedRoute>
          }
        />

        <Route
          path="/borrow"
          element={
            <ProtectedRoute>
              <Borrow />
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={["LIBRARIAN"]}>
              <Users />
            </ProtectedRoute>
          }
        />

        <Route
          path="/fines"
          element={
            <ProtectedRoute>
              <Fines />
            </ProtectedRoute>
          }
        />

        {/* Catch All / 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;