import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './lib/AuthContext.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Home from './pages/Home.jsx';
import RequestNew from './pages/RequestNew.jsx';
import Requests from './pages/Requests.jsx';
import RequestDetail from './pages/RequestDetail.jsx';
import Jobs from './pages/Jobs.jsx';
import JobDetail from './pages/JobDetail.jsx';
import Profile from './pages/Profile.jsx';
import TechInbox from './pages/TechInbox.jsx';
import TechRequestDetail from './pages/TechRequestDetail.jsx';
import TechProfile from './pages/TechProfile.jsx';
import Notifications from './pages/Notifications.jsx';
import Claims from './pages/Claims.jsx';
import ClaimDetail from './pages/ClaimDetail.jsx';

const BOTH = ['CUSTOMER', 'TECHNICIAN'];

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />

      <Route path="/request-new" element={<ProtectedRoute><RequestNew /></ProtectedRoute>} />
      <Route path="/requests" element={<ProtectedRoute><Requests /></ProtectedRoute>} />
      <Route path="/request/:id" element={<ProtectedRoute><RequestDetail /></ProtectedRoute>} />

      {/* Technician screens */}
      <Route path="/tech" element={<ProtectedRoute roles={['TECHNICIAN']}><TechInbox /></ProtectedRoute>} />
      <Route path="/tech/profile" element={<ProtectedRoute roles={['TECHNICIAN']}><TechProfile /></ProtectedRoute>} />
      <Route path="/tech/request/:id" element={<ProtectedRoute roles={['TECHNICIAN']}><TechRequestDetail /></ProtectedRoute>} />

      {/* Screens both roles use */}
      <Route path="/jobs" element={<ProtectedRoute roles={BOTH}><Jobs /></ProtectedRoute>} />
      <Route path="/job/:id" element={<ProtectedRoute roles={BOTH}><JobDetail /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute roles={BOTH}><Profile /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute roles={BOTH}><Notifications /></ProtectedRoute>} />
      <Route path="/claims" element={<ProtectedRoute roles={BOTH}><Claims /></ProtectedRoute>} />
      <Route path="/claim/:id" element={<ProtectedRoute roles={BOTH}><ClaimDetail /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
