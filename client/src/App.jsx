import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useAuthStore from './store/authStore';

// Common Components
import Layout from './components/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import FirePlanner from './pages/FirePlanner';
import TaxWizard from './pages/TaxWizard';
import PortfolioXRay from './pages/PortfolioXRay';
import LifeEvents from './pages/LifeEvents';
import CouplesPlanner from './pages/CouplesPlanner';

function App() {

  return (
    <BrowserRouter>
      {/* Toast Notifications themed to match UI */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: { 
            background: '#071428', 
            color: '#fff', 
            border: '1px solid #1A8CFF',
            boxShadow: '0 0 15px rgba(26,140,255,0.2)'
          },
          success: {
            iconTheme: { primary: '#34D399', secondary: '#071428' },
            style: { border: '1px solid #34D399' }
          },
          error: {
            iconTheme: { primary: '#F87171', secondary: '#071428' },
            style: { border: '1px solid #F87171' }
          }
        }} 
      />
      
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Routes inside Main Layout */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="onboarding" element={<Onboarding />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="fire" element={<FirePlanner />} />
          <Route path="tax" element={<TaxWizard />} />
          <Route path="portfolio" element={<PortfolioXRay />} />
          <Route path="life-events" element={<LifeEvents />} />
          <Route path="couples" element={<CouplesPlanner />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
