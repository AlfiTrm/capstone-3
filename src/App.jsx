import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';

import AuthPage from './features/auth/AuthPage';
import VendorDashboard from './features/vendor/VendorDashboard';
import ScannerDashboard from './features/scanner/ScannerDashboard';
import ManagerDashboard from './features/manager/ManagerDashboard';
import AdminDashboard from './features/admin/AdminDashboard';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<AuthPage />} />
          
          <Route element={<Layout allowedRoles={['vendor']} />}>
            <Route path="/vendor" element={<VendorDashboard />} />
          </Route>
          
          <Route element={<Layout allowedRoles={['scanner']} />}>
            <Route path="/scanner" element={<ScannerDashboard />} />
          </Route>
          
          <Route element={<Layout allowedRoles={['manager']} />}>
            <Route path="/manager" element={<ManagerDashboard />} />
          </Route>

          <Route element={<Layout allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
