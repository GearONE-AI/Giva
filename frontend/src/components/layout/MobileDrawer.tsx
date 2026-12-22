import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { X, Sparkles } from 'lucide-react';
import { BrandLogo } from '../common/Brand';
import { BRAND } from '../../brand';
import { SystemStatusPill } from '../common/Badge';
import { IconButton } from '../common/Button';
import { useTheme } from '../../theme';
import { navGroups, settingsNavItem, type NavItemDef } from './navigation';

export interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isOperational?: boolean;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  isOpen,
  onClose,
  isOperational = true,
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const renderItem = (item: NavItemDef) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === '/'}
        onClick={onClose}
        className={({ isActive }) =>
          `flex items-start gap-3 p-3 rounded-2xl text-xs transition-all ${isActive ? 'font-bold' : 'hover:bg-white/5'}`
        }
        style={({ isActive }) => ({
          backgroundColor: isActive ? colors.secondarySoft : 'transparent',
          color: isActive ? colors.text : colors.textSecondary,
        })}
      >
        {({ isActive }) => (
          <>
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
              style={{
                backgroundColor: isActive ? colors.primarySoft : colors.secondarySoft,
                color: isActive ? colors.text : colors.textSecondary,
              }}
            >
              <Icon size={16} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold leading-tight">{item.label}</span>
              <span className="text-[10px] truncate mt-0.5" style={{ color: colors.textMuted }}>
                {item.desc}
              </span>
            </div>
          </>
        )}
      </NavLink>
    );
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div
        className="relative w-4/5 max-w-xs h-full flex flex-col z-10 p-5 transition-all backdrop-blur-2xl animate-in slide-in-from-left duration-200"
        style={{
          backgroundColor: isDark ? colors.surface : '#eef1f4',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between pb-4"
        >
          <BrandLogo markSize={30} fontSize={19} subtitle={BRAND.product} />
          <IconButton size="sm" variant="ghost" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </IconButton>
        </div>

        {/* System Pill in Drawer */}
        <div className="py-3">
          <SystemStatusPill isOperational={isOperational} />
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto py-2 -mx-2 px-2" aria-label="Primary">
          {[...navGroups, { label: 'Preferences', items: [settingsNavItem] }].map((group) => (
            <div key={group.label} className="mb-4">
              <span
                className="text-[10px] font-bold uppercase tracking-[0.12em] px-3 mb-1.5 block"
                style={{ color: colors.textMuted }}
              >
                {group.label}
              </span>
              <div className="space-y-1">{group.items.map(renderItem)}</div>
            </div>
          ))}
        </nav>

        {/* Footer controls */}
        <div
          className="pt-4 flex flex-col gap-3"
        >
          <div
            className="px-3 py-2 text-[11px]"
            style={{ color: colors.textSecondary }}
          >
            <div className="flex items-center gap-1.5 font-bold mb-0.5" style={{ color: colors.text }}>
              <Sparkles size={12} style={{ color: colors.textSecondary }} />
              {BRAND.full}
            </div>
            {BRAND.tagline}
          </div>
        </div>
      </div>
    </div>
  );
};
