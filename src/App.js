import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from './pages/LoginPage';
import DashboardLayout from './pages/DashboardLayout';

import Home from './pages/Home';
// import AddAdmin from './pages/AddAdmin';
import AddManager from './pages/AddManager';
import AddListing from './pages/AddListing';

import { Toaster } from 'react-hot-toast';
import AuthRoute from './Components/AuthRoute';
import PermissionManagement from './pages/premission/PermissionManagement';
import PlanManagement from './pages/PlanManagement';
import UserManagement from './pages/users/UserManagement';
import AdminManagerManagement from './pages/admin-manager/AdminManagerManagement';
import CreateAdminManagerPage from './pages/admin-manager/CreateAdminManager';
import CourseManagement from './pages/courses/CourseManagement';
import Querry from './pages/Querry';

function App() {
  return (
    <>
      <Toaster />
      <Router>
        <Routes>
          {/* <Route path="/" element={<Navigate to="/login" />} /> */}
          <Route path="/login" element={<LoginPage />} />

          {/* ✅ Dashboard Layout with Nested Routes */}

          <Route path="/" element={
            <AuthRoute>
              <DashboardLayout />
            </AuthRoute>
          }>
            <Route index element={
              <AuthRoute>
                <Home />
              </AuthRoute>
            } />
            <Route path="home" element={<AuthRoute>
              <Home />
            </AuthRoute>
            } />
            {/* <Route path="add-admin" element={<AddAdmin />} /> */}
            <Route path="add-admin" element={<AuthRoute>
              <AdminManagerManagement />
            </AuthRoute>
            } />
            <Route path="add-manager" element={<AuthRoute>
              <AddManager />
            </AuthRoute>
            } />
            <Route path="add-listing" element={<AuthRoute>
              <AddListing />
            </AuthRoute>
            } />
            <Route path="Permission-Management" element={<AuthRoute>
              <PermissionManagement />
            </AuthRoute>
            } />
            <Route path="Plan-Management" element={<AuthRoute>
              <PlanManagement />
            </AuthRoute>
            } />
            <Route path="User-Management" element={<AuthRoute>
              <UserManagement />
            </AuthRoute>
            } />
            <Route path="Courses-Management" element={<AuthRoute>
              <CourseManagement />
            </AuthRoute>
            } />
            <Route path="Query" element={<AuthRoute>
              <Querry />
            </AuthRoute>
            } />

          </Route>

        </Routes>
      </Router>
    </>
  );
}

export default App;
