/* =========================================================
   ROUTES — the full list agreed for Phase 3.
   To add your page: import it and swap its <ComingSoon/>.
========================================================= */

import { Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";
import InvigilatorLayout from "./layouts/InvigilatorLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/public/Login";
import ComingSoon from "./pages/ComingSoon";
import NotFound from "./pages/NotFound";
import Seating from './components/Seating';
import CreateExam from "./components/CreateExam";

export default function App() {
  return (
    <Routes>
      {/* public — Manmeet */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<ComingSoon name="Home" owner="Manmeet" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<ComingSoon name="Register" owner="Manmeet" />} />
        <Route path="/verify-email" element={<ComingSoon name="Verify email" owner="Manmeet" />} />
        <Route path="/forgot-password" element={<ComingSoon name="Forgot password" owner="Manmeet" />} />
        <Route path="/reset-password" element={<ComingSoon name="Reset password" owner="Manmeet" />} />
      </Route>
      {/* <Route path="/test-create-exam" element={<CreateExam />} />
      <Route path="/test-seating" element={<Seating />} /> */}

      
      {/* admin */}
      <Route
        path="/admin"
        element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}
      >
        <Route index element={<ComingSoon name="Dashboard" owner="Jiya" />} />
        <Route path="upload" element={<ComingSoon name="Upload" owner="Jiya" />} />
        <Route path="timetable" element={<ComingSoon name="Timetable" owner="Jiya" />} />
        <Route path="exams/new" element={<CreateExam />} /> 
        <Route path="exams/:examId/seating" element={<Seating />} />
        <Route path="exams/:examId/assign" element={<ComingSoon name="Assign invigilators" owner="Manmeet" />} />
        <Route path="exams/:examId/report" element={<ComingSoon name="Exam report" owner="Jiya" />} />
      </Route>

      {/* invigilator — Anupam */}
      <Route
        path="/invigilator"
        element={<ProtectedRoute role="invigilator"><InvigilatorLayout /></ProtectedRoute>}
      >
        <Route index element={<ComingSoon name="My duties" owner="Anupam" />} />
        <Route path="duty/:examId" element={<ComingSoon name="Hall duty" owner="Anupam" />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
