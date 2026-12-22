import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Gauge,
  MessageSquare,
  Image as ImageIcon,
  Video,
  FolderOpen,
  Sparkles,
  Menu,
} from 'lucide-react';
import { useTheme } from '../../theme';
import { BRAND } from '../../brand';

export interface BottomNavProps {
  onOpenMobileMenu: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ onOpenMobileMenu }) => {
  const { colors, mode } = useTheme();
  const location = useLocation();
  const isDark = mode === 'dark';

  const leftItems = [
    { to: '/', label: 'Home', icon: Gauge },
    { to: '/images', label: 'Images', icon: ImageIcon },
  ];

  const rightItems = [
    { to: '/videos', label: 'Videos', icon: Video },
    { to: '/assets', label: 'Assets', icon: FolderOpen },
  ];

  const isChatActive = location.pathname === '/chat';

  const getIconColor = (isActive: boolean) => {
    if (isActive) {
      return colors.text;
    }
    return isDark ? 'rgba(255, 255, 255, 0.55)' : 'rgba(15, 23, 42, 0.52)';
  };

  return (
    <div
      className="md:hidden fixed left-3 right-3 bottom-3 z-40 select-none max-w-lg mx-auto pb-safe"
      style={{
        height: '66px',
        filter: isDark ? 'drop-shadow(0 8px 24px rgba(0, 0, 0, 0.55))' : 'drop-shadow(0 8px 20px rgba(0, 0, 0, 0.12))',
      }}
      aria-label={`${BRAND.full} navigation`}
    >
      {/* 1. Glass Backdrop Pill with Specular Highlight */}
      <div
        className="absolute inset-0 rounded-[33px] border overflow-hidden pointer-events-none backdrop-blur-xl"
        style={{
          backgroundColor: isDark ? 'rgba(16, 22, 40, 0.74)' : 'rgba(250, 252, 255, 0.80)',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(15, 23, 42, 0.10)',
        }}
      >
        {/* Top Specular Sheen Line */}
        <div
          className="absolute top-0 left-5 right-5 h-[1px]"
          style={{
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.95)',
          }}
        />
      </div>

      {/* 2. Navigation Content Row */}
      <div className="relative flex items-center justify-between h-full px-3">
        {/* Left Side Items */}
        <div className="flex-1 flex items-center justify-around">
          {leftItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className="flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90"
              >
                <div
                  className="px-3.5 py-1 rounded-xl flex items-center justify-center transition-colors"
                  style={{
                    backgroundColor: isActive
                      ? (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)')
                      : 'transparent',
                  }}
                >
                  <Icon
                    size={isActive ? 22 : 20}
                    color={getIconColor(isActive)}
                    strokeWidth={isActive ? 2.4 : 1.8}
                  />
                </div>
                <span
                  className="text-[10px] mt-0.5 tracking-tight"
                  style={{
                    color: getIconColor(isActive),
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>

        {/* Center Elevated Action Button (GearONE Signature AI Hub) */}
        <div className="relative -top-3 mx-1 flex flex-col items-center">
          <NavLink
            to="/chat"
            className="w-[52px] h-[52px] rounded-full flex items-center justify-center border shadow-xl transition-all duration-200 active:scale-95"
            style={{
              backgroundColor: colors.primaryAction,
              borderColor: colors.primaryActionBorder,
              color: colors.primaryActionForeground,
              boxShadow: isDark
                ? '0 6px 22px rgba(120, 150, 255, 0.35)'
                : '0 6px 18px rgba(30, 50, 110, 0.35)',
            }}
            aria-label="Open AI Assistant"
          >
            <Sparkles size={24} strokeWidth={2.4} />
          </NavLink>
          <span
            className="text-[10px] font-bold mt-1 tracking-tight"
            style={{ color: colors.text }}
          >
            AI Chat
          </span>
        </div>

        {/* Right Side Items */}
        <div className="flex-1 flex items-center justify-around">
          {rightItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className="flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90"
              >
                <div
                  className="px-3.5 py-1 rounded-xl flex items-center justify-center transition-colors"
                  style={{
                    backgroundColor: isActive
                      ? (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)')
                      : 'transparent',
                  }}
                >
                  <Icon
                    size={isActive ? 22 : 20}
                    color={getIconColor(isActive)}
                    strokeWidth={isActive ? 2.4 : 1.8}
                  />
                </div>
                <span
                  className="text-[10px] mt-0.5 tracking-tight"
                  style={{
                    color: getIconColor(isActive),
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {item.label}
                </span>
              </NavLink>
            );
          })}

          {/* More trigger */}
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90 cursor-pointer"
            aria-label="More navigation"
          >
            <div className="px-3.5 py-1 rounded-xl flex items-center justify-center">
              <Menu size={20} color={getIconColor(false)} strokeWidth={1.8} />
            </div>
            <span
              className="text-[10px] mt-0.5 tracking-tight"
              style={{
                color: getIconColor(false),
                fontWeight: 500,
              }}
            >
              More
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
