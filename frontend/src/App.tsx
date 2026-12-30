import React, { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './theme';
import { SettingsProvider } from './settings';
import { AppShell } from './components/layout';
import { LoadingScreen } from './components/common/Loading';
import { PageLoadingProvider } from './components/common/Loading/PageLoadingContext';
import { WelcomeModal } from './components/common/Modal/WelcomeModal';
import Dashboard from './pages/Dashboard';
import ChatPage from './pages/Chat';
import ImageStudio from './pages/ImageStudio';
import VideoStudio from './pages/VideoStudio';
import AssetsPage from './pages/Assets';
import SettingsPage from './pages/Settings';
import ModelsPage from './pages/Models';
import JobsPage from './pages/Jobs';
import ApiPage from './pages/Api';
import AuthPage from './pages/Auth';

function hasAccessToken(): boolean {
  return Boolean(
    localStorage.getItem('giva_access_token') || sessionStorage.getItem('giva_access_token')
  );
}

function useIsAuthenticated(): boolean {
  const [isAuthenticated, setIsAuthenticated] = useState(hasAccessToken);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsAuthenticated(hasAccessToken());
  }, [pathname]);

  useEffect(() => {
    const sync = () => setIsAuthenticated(hasAccessToken());
    window.addEventListener('storage', sync);
    window.addEventListener('giva-auth-change', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('giva-auth-change', sync);
    };
  }, []);

  return isAuthenticated;
}

function AppContent() {
  const { pathname } = useLocation();
  const isAuthenticated = useIsAuthenticated();
  const isAuthRoute = pathname === '/login' || pathname === '/signup';

  if (isAuthRoute) {
    if (isAuthenticated) {
      return <Navigate to="/" replace />;
    }
    return (
      <>
        <LoadingScreen watchKey={pathname} />
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage />} />
        </Routes>
      </>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <LoadingScreen watchKey={pathname} />
      <WelcomeModal />
      <AppShell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/images" element={<ImageStudio />} />
          <Route path="/videos" element={<VideoStudio />} />
          <Route path="/assets" element={<AssetsPage />} />
          <Route path="/models" element={<ModelsPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/api" element={<ApiPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <PageLoadingProvider>
          <AppContent />
        </PageLoadingProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}
