import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Profile } from './pages/Profile';
import { SubjectOverview } from './pages/SubjectOverview';
import { VideoPage } from './pages/VideoPage';
import { AuthGuard, PublicOnly } from './components/Auth/AuthGuard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        
        {/* Auth routes - redirect if already logged in */}
        <Route
          path="/login"
          element={
            <PublicOnly>
              <Login />
            </PublicOnly>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnly>
              <Register />
            </PublicOnly>
          }
        />

        {/* Protected routes */}
        <Route
          path="/profile"
          element={
            <AuthGuard>
              <Profile />
            </AuthGuard>
          }
        />
        <Route
          path="/subjects/:subjectId"
          element={
            <AuthGuard>
              <SubjectOverview />
            </AuthGuard>
          }
        />
        <Route
          path="/subjects/:subjectId/video/:videoId"
          element={
            <AuthGuard>
              <VideoPage />
            </AuthGuard>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
