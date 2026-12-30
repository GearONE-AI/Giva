import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck } from 'lucide-react';
import { api } from '../../api';
import { useTheme } from '../../theme';
import { Button, IconButton } from '../common/Button';
import { BrandLogo } from '../common/Brand';
import { ConfirmDialog } from '../common/Modal';
import { BRAND } from '../../brand';

type HeaderUser = {
  email?: string;
  user_metadata?: { full_name?: string; avatar_url?: string };
};

function getInitials(name?: string, email?: string): string {
  const source = (name || email || '').trim();
  if (!source) return 'U';
  const parts = source.split(/[\s.@_-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function clearAuthStorage() {
  for (const key of ['giva_access_token', 'giva_refresh_token', 'giva_user']) {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }
  window.dispatchEvent(new Event('giva-auth-change'));
}

export interface HeaderProps {
  title: string;
  subtitle?: string;
  onOpenMobileMenu?: () => void;
}

/** Closes a popover on outside click or Escape. */
function useDismiss(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);
  return ref;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  onOpenMobileMenu,
}) => {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const isDark = true;
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [user, setUser] = useState<HeaderUser | null>(() => {
    try {
      const raw = localStorage.getItem('giva_user') || sessionStorage.getItem('giva_user');
      return raw ? (JSON.parse(raw) as HeaderUser) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const token =
      localStorage.getItem('giva_access_token') || sessionStorage.getItem('giva_access_token');
    if (!token) return;
    let cancelled = false;
    api.auth
      .me(token)
      .then((data) => {
        if (!cancelled && data) setUser(data as HeaderUser);
      })
      .catch(() => {
        // Ignore transient fetch errors; keep cached user.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const displayName = user?.user_metadata?.full_name?.trim() || user?.email?.split('@')[0] || 'Account';
  const displayEmail = user?.email || window.location.host;
  const avatarUrl = user?.user_metadata?.avatar_url;
  const initials = getInitials(user?.user_metadata?.full_name, user?.email);

  const handleSignOut = async () => {
    setSigningOut(true);
    const token =
      localStorage.getItem('giva_access_token') || sessionStorage.getItem('giva_access_token');
    try {
      if (token) await api.auth.logout(token);
    } catch {
      // Always clear local session even if remote logout fails.
    } finally {
      clearAuthStorage();
      setSigningOut(false);
      setConfirmSignOut(false);
      setProfileOpen(false);
      navigate('/login', { replace: true });
    }
  };

  const profileRef = useDismiss(profileOpen, () => setProfileOpen(false));

  const popoverStyle: React.CSSProperties = {
    backgroundColor: colors.panelSolid,
    boxShadow: isDark
      ? '0 20px 50px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255,255,255,0.06)'
      : '0 16px 40px rgba(15, 23, 42, 0.14)',
  };

  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between gap-2 sm:gap-4 h-[64px] px-3 sm:px-6 md:px-8 select-none"
      style={{
        // Borderless: a frosted, filled surface separates the header from scrolling content.
        backgroundColor: isDark ? 'rgba(11, 13, 16, 0.88)' : 'rgba(255, 255, 255, 0.78)',
        backdropFilter: 'blur(20px) saturate(140%)',
        WebkitBackdropFilter: 'blur(20px) saturate(140%)',
        boxShadow: isDark
          ? '0 10px 30px rgba(0, 0, 0, 0.28)'
          : '0 8px 24px rgba(15, 23, 42, 0.06)',
      }}
    >
      {/* Left: mobile menu + brand / page title */}
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileMenu && (
          <IconButton
            size="sm"
            variant="ghost"
            onClick={onOpenMobileMenu}
            aria-label="Open mobile navigation menu"
            className="md:hidden"
          >
            <Menu size={20} />
          </IconButton>
        )}

        <NavLink to="/" className="hidden sm:flex md:hidden items-center">
          <BrandLogo markSize={28} fontSize={18} subtitle={BRAND.product} />
        </NavLink>

        <div className="flex flex-col min-w-0">
          <h1
            className="text-base md:text-lg font-extrabold tracking-tight truncate leading-tight"
            style={{
              color: colors.text,
              fontFamily: "'Manrope', 'Inter', system-ui, sans-serif",
            }}
          >
            {title}
          </h1>
          {subtitle && (
            <span className="hidden sm:block text-xs font-medium truncate" style={{ color: colors.textMuted }}>
              {subtitle}
            </span>
          )}
        </div>
      </div>

      {/* Right: theme, profile */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            aria-expanded={profileOpen}
            aria-label="Account menu"
            className="flex items-center justify-center w-10 h-10 rounded-full cursor-pointer transition-all duration-200 hover:brightness-110 select-none"
            style={{
              backgroundColor: isDark ? 'rgba(150, 170, 255, 0.10)' : 'rgba(30, 50, 110, 0.07)',
            }}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-[11px]"
                style={{
                  backgroundColor: colors.primaryAction,
                  color: colors.primaryActionForeground,
                }}
              >
                {initials}
              </div>
            )}
          </button>

          {profileOpen && (
            <div
              className="absolute right-0 top-14 w-64 rounded-2xl p-3 z-40 animate-in fade-in zoom-in-95 space-y-2"
              style={popoverStyle}
            >
              <div className="px-2 py-1.5">
                <strong className="block text-sm font-bold truncate" style={{ color: colors.text }}>
                  {displayName}
                </strong>
                <span className="block text-xs truncate" style={{ color: colors.textSecondary }}>
                  {displayEmail}
                </span>
              </div>
              <div
                className="px-3 py-2 rounded-xl flex items-center gap-2 text-xs font-medium"
                style={{ backgroundColor: colors.successSoft, color: colors.success }}
              >
                <ShieldCheck size={14} /> Connected
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                leftIcon={<LogOut size={14} />}
                onClick={() => {
                  setProfileOpen(false);
                  setConfirmSignOut(true);
                }}
              >
                Sign out
              </Button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmSignOut}
        onClose={() => !signingOut && setConfirmSignOut(false)}
        onConfirm={handleSignOut}
        title="Sign out?"
        description="You will need to sign in again to access your studio and assets."
        confirmLabel="Sign out"
        cancelLabel="Cancel"
        loading={signingOut}
      />
    </header>
  );
};
