import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Cpu } from 'lucide-react';
import { BrandLogo, BrandMark } from '../common/Brand';
import { BRAND } from '../../brand';
import { useTheme } from '../../theme';
import { navGroups, settingsNavItem, type NavItemDef } from './navigation';

export interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  isOperational?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed = false,
  onToggleCollapse,
  isOperational = true,
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  const renderItem = (item: NavItemDef) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === '/'}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) =>
          `group relative flex items-center gap-3 rounded-xl text-sm transition-colors duration-150 ${
            collapsed ? 'justify-center h-11 w-11 mx-auto' : 'px-3 py-2.5'
          } ${isActive ? 'font-semibold' : 'font-medium hover:bg-white/5'}`
        }
        style={({ isActive }) => ({
          backgroundColor: isActive ? colors.secondarySoft : 'transparent',
          color: isActive ? colors.text : colors.textSecondary,
        })}
      >
        {({ isActive }) => (
          <>
            {isActive && !collapsed && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-full"
                style={{ backgroundColor: colors.text }}
              />
            )}
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span className="truncate flex-1 tracking-tight">{item.label}</span>}
            {!collapsed && item.badge && (
              <span
                className="text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider"
                style={{
                  backgroundColor: item.badgeTone === 'emerald' ? colors.successSoft : colors.primarySoft,
                  color: item.badgeTone === 'emerald' ? colors.success : colors.textSecondary,
                }}
              >
                {item.badge}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 h-screen sticky top-0 z-30 select-none transition-[width] duration-300 border-r ${
        collapsed ? 'w-[76px]' : 'w-[232px] lg:w-[248px] xl:w-[264px] 2xl:w-[280px]'
      }`}
      style={{
        backgroundColor: isDark ? colors.surface : '#eef1f4',
        borderColor: colors.border,
        boxShadow: isDark ? '4px 0 18px rgba(0, 0, 0, 0.22)' : '4px 0 24px rgba(30, 50, 110, 0.12)',
      }}
    >
      {/* Brand */}
      <div
        className={`flex items-center h-[72px] shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-5'
        }`}
      >
        <NavLink to="/" className="flex items-center overflow-hidden" aria-label={`${BRAND.full} home`}>
          {collapsed ? (
            <BrandMark size={38} />
          ) : (
            <BrandLogo markSize={40} fontSize={22} subtitle={BRAND.product} />
          )}
        </NavLink>
        {onToggleCollapse && !collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors hover:bg-white/10"
            style={{ color: colors.textSecondary }}
          >
            <ChevronLeft size={16} />
          </button>
        )}
      </div>

      {/* Grouped navigation */}
      <nav className="flex-1 min-h-0 px-3 pb-2 overflow-y-auto" aria-label="Primary">
        {navGroups.map((group, index) => (
          <div key={group.label} className={index === 0 ? '' : collapsed ? 'mt-2 pt-2 border-t' : 'mt-3'}>
            {!collapsed && (
              <div
                className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.12em]"
                style={{ color: colors.textMuted }}
              >
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">{group.items.map(renderItem)}</div>
          </div>
        ))}
      </nav>

      {/* Footer: engine status + settings */}
      <div className="px-3 pb-3 pt-3 space-y-2 border-t" style={{ borderColor: colors.panelBorder }}>
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2.5">
            <Cpu size={18} style={{ color: colors.textSecondary }} className="shrink-0" />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-sm font-medium tracking-tight truncate" style={{ color: colors.text }}>
                Local engine
              </div>
              <div className="flex items-center gap-1.5 text-[11px] mt-0.5" style={{ color: colors.textSecondary }}>
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: isOperational ? colors.success : colors.danger }}
                />
                {isOperational ? 'Online' : 'Offline'}
              </div>
            </div>
          </div>
        )}

        {renderItem(settingsNavItem)}

        {onToggleCollapse && collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="flex items-center justify-center h-11 w-11 mx-auto rounded-xl cursor-pointer hover:bg-white/5"
            style={{ color: colors.textSecondary }}
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>
    </aside>
  );
};
