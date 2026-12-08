/* =========================================================
   ROUTES — the full list agreed for Phase 3.
   To add your page: import it and swap its <ComingSoon/>.
========================================================= */

import { Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";
import InvigilatorLayout from "./layouts/InvigilatorLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import MyDuties from "./pages/invigilator/MyDuties";
import HallDuty from "./pages/invigilator/HallDuty";
import Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import VerifyEmail from "./pages/public/VerifyEmail";
import ForgotPassword from "./pages/public/ForgotPassword";
import ResetPassword from "./pages/public/ResetPassword";
import ComingSoon from "./pages/ComingSoon";
import NotFound from "./pages/NotFound";
import Assign from "./pages/admin/Assign";
import Upload from "./pages/admin/Upload";
import Dashboard from "./pages/admin/Dashboard";
import Timetable from "./pages/admin/Timetable";
import Report from "./pages/admin/Report";
import Seating from "./pages/admin/Seating";
import CreateExams from "./pages/admin/CreateExams";

export default function App() {
  return (
    <Routes>
      {/* public — Manmeet */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

  
      {/* admin */}
      <Route
        path="/admin"
        element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}
      >
        <Route index element={<Dashboard />} />
        <Route path="upload" element={<Upload />} />
        <Route path="timetable" element={<Timetable />} />
        <Route path="exams/new" element={<CreateExams />} />
        <Route path="exams/:examId/seating" element={<Seating />} />
        <Route path="exams/:examId/assign" element={<Assign />} />
        <Route path="exams/:examId/report" element={<Report />} />
      </Route>

      {/* invigilator */}
      <Route
        path="/invigilator"
        element={<ProtectedRoute role="invigilator"><InvigilatorLayout /></ProtectedRoute>}
      >
        <Route index element={<MyDuties />} />
        <Route path="duty/:examId" element={<HallDuty />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
