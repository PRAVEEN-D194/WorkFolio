import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';

// Layout & Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Public & Auth Pages
import LandingLogin from './pages/LandingLogin';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Unauthorized from './pages/Unauthorized';

// Student Pages
import StudentHome from './pages/student/StudentHome';
import MyReports from './pages/student/MyReports';
import ReportDetail from './pages/student/ReportDetail';
import CampusIssues from './pages/student/CampusIssues';

// Staff Pages
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffIssues from './pages/staff/StaffIssues';
import StaffReports from './pages/staff/StaffReports';

// Admin Pages
import CommandCenter from './pages/admin/CommandCenter';
import CampusMap from './pages/admin/CampusMap';
import Departments from './pages/admin/Departments';
import RawReports from './pages/admin/RawReports';
import Analytics from './pages/admin/Analytics';

function NotificationBanner() {
  const { activeNotification } = useApp();
  if (!activeNotification) return null;

  return (
    <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-panel text-xs font-mono border shadow-lg flex items-center space-x-2 animate-fadeIn ${
      activeNotification.type === 'error'
        ? 'bg-signal-high text-white border-signal-high'
        : activeNotification.type === 'success'
        ? 'bg-signal-low text-white border-signal-low'
        : 'bg-surface text-ink border-border'
    }`}>
      <span>●</span>
      <span>{activeNotification.message}</span>
    </div>
  );
}

function MainLayout({ children }) {
  return (
    <div className="min-h-screen text-[#0F172A] flex flex-col relative overflow-x-clip">
      {/* Subtle Ambient Color Refraction Pools for Frosted Glass Depth */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        {/* Soft Ice-Blue Pool top-right */}
        <div 
          className="absolute -top-[10%] right-[5%] w-[600px] h-[600px] rounded-full opacity-60"
          style={{
            background: 'radial-gradient(circle, rgba(219, 234, 254, 0.7) 0%, rgba(219, 234, 254, 0) 70%)'
          }}
        />
        {/* Soft Lavender Pool top-left */}
        <div 
          className="absolute top-[20%] -left-[10%] w-[650px] h-[650px] rounded-full opacity-50"
          style={{
            background: 'radial-gradient(circle, rgba(224, 231, 255, 0.6) 0%, rgba(224, 231, 255, 0) 70%)'
          }}
        />
        {/* Soft Sky Pool bottom-right */}
        <div 
          className="absolute bottom-[5%] right-[10%] w-[550px] h-[550px] rounded-full opacity-45"
          style={{
            background: 'radial-gradient(circle, rgba(224, 242, 254, 0.6) 0%, rgba(224, 242, 254, 0) 70%)'
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 pb-10 pt-2 sm:pt-4">
          {children}
        </main>
        <Footer />
        <NotificationBanner />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingLogin />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Protected Student Routes (Student Only) */}
            <Route path="/student" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentHome />
              </ProtectedRoute>
            } />
            <Route path="/student/dashboard" element={<Navigate to="/student" replace />} />
            <Route path="/student/my-reports" element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyReports />
              </ProtectedRoute>
            } />
            <Route path="/student/report/:id" element={
              <ProtectedRoute allowedRoles={['student', 'staff', 'admin']}>
                <ReportDetail />
              </ProtectedRoute>
            } />
            <Route path="/student/reports/:id" element={
              <ProtectedRoute allowedRoles={['student', 'staff', 'admin']}>
                <ReportDetail />
              </ProtectedRoute>
            } />
            <Route path="/student/issues" element={
              <ProtectedRoute allowedRoles={['student', 'staff', 'admin']}>
                <CampusIssues />
              </ProtectedRoute>
            } />

            {/* Protected Staff Routes (Staff & Admin) */}
            <Route path="/staff" element={
              <ProtectedRoute allowedRoles={['staff', 'admin']}>
                <StaffDashboard />
              </ProtectedRoute>
            } />
            <Route path="/staff/dashboard" element={<Navigate to="/staff" replace />} />
            <Route path="/staff/issues" element={
              <ProtectedRoute allowedRoles={['staff', 'admin']}>
                <StaffIssues />
              </ProtectedRoute>
            } />
            <Route path="/staff/reports" element={
              <ProtectedRoute allowedRoles={['staff', 'admin']}>
                <StaffReports />
              </ProtectedRoute>
            } />

            {/* Protected Admin Routes (Admin Only) */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CommandCenter />
              </ProtectedRoute>
            } />
            <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
            <Route path="/admin/clusters" element={<Navigate to="/admin" replace />} />
            <Route path="/admin/map" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CampusMap />
              </ProtectedRoute>
            } />
            <Route path="/admin/departments" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Departments />
              </ProtectedRoute>
            } />
            <Route path="/admin/reports" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <RawReports />
              </ProtectedRoute>
            } />
            <Route path="/admin/analytics" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Analytics />
              </ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MainLayout>
      </BrowserRouter>
    </AppProvider>
  );
}
