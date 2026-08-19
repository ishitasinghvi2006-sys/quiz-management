import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Unauthorized from "./pages/Unauthorized";

import AdminLayout from "./layouts/AdminLayout";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminStudents from "./pages/admin/AdminStudents";
import AdminQuizzes from "./pages/admin/AdminQuizzes";
import QuizForm from "./pages/admin/QuizForm";
import AdminCategories from "./pages/admin/AdminCategories";
import QuizQuestions from "./pages/admin/QuizQuestions";
import AdminAnalytics from "./pages/admin/AdminAnalytics";

import StudentLayout from "./layouts/StudentLayout";
import StudentOverview from "./pages/student/StudentOverview";
import BrowseQuizzes from "./pages/student/BrowseQuizzes";
import QuizDetails from "./pages/student/QuizDetails";
import QuizAttempt from "./pages/student/QuizAttempt";
import QuizResult from "./pages/student/QuizResult";
import AttemptHistory from "./pages/student/AttemptHistory";
import Leaderboard from "./pages/student/Leaderboard";

// --------------------------------------------------------------
// Day 12 adds the leaderboard (overall / category / weekly / monthly)
// as the last remaining piece.
// --------------------------------------------------------------

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Admin */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminOverview />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="quizzes" element={<AdminQuizzes />} />
            <Route path="quizzes/new" element={<QuizForm />} />
            <Route path="quizzes/:id/edit" element={<QuizForm />} />
            <Route path="quizzes/:id/questions" element={<QuizQuestions />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="analytics" element={<AdminAnalytics />} />
          </Route>

          {/* Student */}
          <Route
            path="/student"
            element={
              <ProtectedRoute roles={["STUDENT"]}>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<StudentOverview />} />
            <Route path="quizzes" element={<BrowseQuizzes />} />
            <Route path="quizzes/:id" element={<QuizDetails />} />
            <Route path="history" element={<AttemptHistory />} />
            <Route path="leaderboard" element={<Leaderboard />} />
          </Route>

          {/* Quiz attempt + result are full-screen (no sidebar) but still student-only */}
          <Route
            path="/student/attempts/:id"
            element={
              <ProtectedRoute roles={["STUDENT"]}>
                <QuizAttempt />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/attempts/:id/result"
            element={
              <ProtectedRoute roles={["STUDENT"]}>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<QuizResult />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
