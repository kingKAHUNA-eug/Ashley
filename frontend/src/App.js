import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import { useLocation } from 'react-router-dom';

import Login       from './pages/Login';
import Dashboard   from './pages/Dashboard';
import Employees   from './pages/Employees';
import Departments from './pages/Departments';
import Positions   from './pages/Positions';
import Users       from './pages/Users';
import StatusReport from './pages/StatusReport';

// Wrapper that conditionally shows the Navbar
const Layout = ({ children }) => {
  const location = useLocation();
  const showNav  = location.pathname !== '/login';
  return (
    <>
      {showNav && <Navbar />}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <InnerApp />
      </AuthProvider>
    </BrowserRouter>
  );
}

function InnerApp() {
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />
        <Route path="/employees" element={
          <ProtectedRoute><Employees /></ProtectedRoute>
        } />
        <Route path="/departments" element={
          <ProtectedRoute><Departments /></ProtectedRoute>
        } />
        <Route path="/positions" element={
          <ProtectedRoute><Positions /></ProtectedRoute>
        } />
        <Route path="/users" element={
          <ProtectedRoute><Users /></ProtectedRoute>
        } />
        <Route path="/report" element={
          <ProtectedRoute><StatusReport /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
