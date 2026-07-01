import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './layouts/MainLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MyEquipment from './pages/MyEquipment';
import EquipmentDetails from './pages/EquipmentDetails';
import CreateEquipment from './pages/CreateEquipment';
import EditEquipment from './pages/EditEquipment';
import MyBookings from './pages/MyBookings';
import BookingRequests from './pages/BookingRequests';
import KYCSubmission from './pages/KYCSubmission';
import KYCStatus from './pages/KYCStatus';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Main Layout Pages */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="equipment/:id" element={<EquipmentDetails />} />

            {/* Authenticated User Protected Pages */}
            <Route path="dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="my-equipment" element={
              <ProtectedRoute>
                <MyEquipment />
              </ProtectedRoute>
            } />
            <Route path="equipment/create" element={
              <ProtectedRoute>
                <CreateEquipment />
              </ProtectedRoute>
            } />
            <Route path="equipment/:id/edit" element={
              <ProtectedRoute>
                <EditEquipment />
              </ProtectedRoute>
            } />
            <Route path="my-bookings" element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            } />
            <Route path="booking-requests" element={
              <ProtectedRoute>
                <BookingRequests />
              </ProtectedRoute>
            } />
            <Route path="kyc/submit" element={
              <ProtectedRoute>
                <KYCSubmission />
              </ProtectedRoute>
            } />
            <Route path="kyc/status" element={
              <ProtectedRoute>
                <KYCStatus />
              </ProtectedRoute>
            } />

            {/* Role Admin Protected Pages */}
            <Route path="admin" element={
              <ProtectedRoute requiredRole="ROLE_ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            } />

            {/* 454 Page */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
