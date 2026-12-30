import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileDrawer } from './MobileDrawer';
import { NgrokBanner } from './NgrokBanner';
import { ScreenBackground } from '../common/ScreenBackground';
import { useTheme } from '../../theme';
import { api, type Health } from '../../api';
import { BRAND } from '../../brand';

export interface AppShellProps {
  children: React.ReactNode;
}

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'System overview & hardware orchestration' },
  '/chat': { title: 'AI Chat Studio', subtitle: 'Low-latency streaming conversation with your local models' },
  '/images': { title: 'Image Studio', subtitle: 'High-fidelity image generation on your own hardware' },
  '/videos': { title: 'Video Studio', subtitle: 'Cinematic AI video synthesis & rendering pipeline' },
  '/assets': { title: 'Assets', subtitle: 'Generated images & videos' },
  '/models': { title: 'Model Registry', subtitle: 'Available language and media models' },
  '/jobs': { title: 'Job Queue', subtitle: 'Asynchronous task queue & generation monitors' },
  '/api': { title: 'API Access', subtitle: 'Developer endpoints & local gateway configuration' },
  '/settings': { title: 'Settings', subtitle: 'Chat, image & video defaults' },
};

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const location = useLocation();
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [health, setHealth] = useState<Health>();

  useEffect(() => {
    // Initial health check & periodic check
    const checkHealth = () => {
      api.health()
        .then((res) => setHealth(res))
        .catch(() => setHealth(undefined));
    };
    checkHealth();
    const interval = setInterval(checkHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const currentMeta = pageTitles[location.pathname] ?? {
    title: BRAND.full,
    subtitle: BRAND.tagline,
  };

  const isOperational = health?.status === 'ok';

  return (
    <ScreenBackground>
      <div
        className="min-h-screen flex flex-col md:flex-row relative"
        style={{ ['--sidebar-width' as string]: sidebarCollapsed ? '76px' : '232px' }}
      >
        {/* Desktop Collapsible Sidebar */}
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          isOperational={isOperational}
        />

        {/* Main Content Area */}
        <div
          className="relative z-10 flex-1 flex flex-col min-w-0 pb-6 md:pb-8"
        >
          <Header
            title={currentMeta.title}
            subtitle={currentMeta.subtitle}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <NgrokBanner />

          <main
            className={`flex-1 px-3 sm:px-6 md:px-8 py-4 sm:py-7 w-full animate-in fade-in duration-200 ${
              location.pathname === '/' || location.pathname === '/chat' || location.pathname === '/images' || location.pathname === '/videos' || location.pathname === '/assets' || location.pathname === '/settings' || location.pathname === '/jobs'
                ? ''
                : 'max-w-5xl mx-auto'
            }`}
          >
            {children}
          </main>
        </div>

        {/* Mobile Navigation Drawer */}
        <MobileDrawer
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          isOperational={isOperational}
        />
      </div>
    </ScreenBackground>
  );
};
