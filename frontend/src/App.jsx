import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';

// Layout & Components
import Navbar from './components/Navbar';

// Pages
import LandingLogin from './pages/LandingLogin';
import Login from './pages/Login';
import Signup from './pages/Signup';
import StudentHome from './pages/student/StudentHome';
import MyReports from './pages/student/MyReports';
import ReportDetail from './pages/student/ReportDetail';
import CampusIssues from './pages/student/CampusIssues';

import CommandCenter from './pages/admin/CommandCenter';
import IssueClusters from './pages/admin/IssueClusters';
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
    <div className="min-h-screen bg-bg text-ink flex flex-col selection:bg-accent/20">
      <Navbar />
      <main className="flex-1 pb-16">
        {children}
      </main>
      <NotificationBanner />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            {/* Landing & Authentication Routes */}
            <Route path="/" element={<LandingLogin />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Student Routes & Aliases */}
            <Route path="/student" element={<StudentHome />} />
            <Route path="/student/dashboard" element={<Navigate to="/student" replace />} />
            <Route path="/student/my-reports" element={<MyReports />} />
            <Route path="/student/report/:id" element={<ReportDetail />} />
            <Route path="/student/issues" element={<CampusIssues />} />

            {/* Admin & Staff Routes & Aliases */}
            <Route path="/admin" element={<CommandCenter />} />
            <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
            <Route path="/staff/dashboard" element={<Navigate to="/admin" replace />} />
            <Route path="/admin/clusters" element={<IssueClusters />} />
            <Route path="/admin/map" element={<CampusMap />} />
            <Route path="/admin/departments" element={<Departments />} />
            <Route path="/admin/reports" element={<RawReports />} />
            <Route path="/admin/analytics" element={<Analytics />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MainLayout>
      </BrowserRouter>
    </AppProvider>
  );
}
