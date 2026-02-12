import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from './pages/LoginPage';
import DashboardLayout from './pages/DashboardLayout';

import Home from './pages/Home';
import AddAdmin from './pages/AddAdmin';
import AddManager from './pages/AddManager';
import AddListing from './pages/AddListing';

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <>
      <Toaster />
      <Router>
        <Routes>
          {/* <Route path="/" element={<Navigate to="/login" />} /> */}
          <Route path="/" element={<LoginPage />} />

          {/* ✅ Dashboard Layout with Nested Routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Home />} />
            <Route path="home" element={<Home />} />
            <Route path="add-admin" element={<AddAdmin />} />
            <Route path="add-manager" element={<AddManager />} />
            <Route path="add-listing" element={<AddListing />} />
          </Route>

        </Routes>
      </Router>
    </>
  );
}

export default App;
