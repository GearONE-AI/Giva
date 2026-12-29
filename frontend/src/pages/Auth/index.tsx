import React from 'react';
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useTheme } from '../../theme';
import { BRAND } from '../../brand';
import { BrandLogo } from '../../components/common/Brand';
import { ScreenBackground } from '../../components/common/ScreenBackground';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { useAuthForm } from './hooks/useAuthForm';
import { AuthBrandPanel } from './components/AuthBrandPanel';
import { SsoButtons } from './components/SsoButtons';
import { PasswordStrengthBar } from './components/PasswordStrengthBar';

export default function AuthPage() {
  const { colors } = useTheme();
  const auth = useAuthForm();

  return (
    <ScreenBackground className="flex items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full blur-[130px] opacity-20"
          style={{ background: 'radial-gradient(circle, #7aa2ff 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-48 right-0 h-[460px] w-[460px] rounded-full blur-[140px] opacity-15"
          style={{ background: 'radial-gradient(circle, #c8ccd3 0%, transparent 70%)' }}
        />
      </div>

      <div
        className="relative grid w-full max-w-[1120px] overflow-hidden rounded-[28px] border shadow-[0_32px_90px_-30px_rgba(0,0,0,0.85)] backdrop-blur-2xl lg:grid-cols-[1.08fr_0.92fr]"
        style={{ backgroundColor: 'rgba(19, 21, 24, 0.72)', borderColor: colors.border }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 50%, transparent 100%)',
          }}
        />

        <AuthBrandPanel />

        <div className="flex flex-col justify-center p-6 sm:p-10 xl:p-12">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <BrandLogo markSize={30} fontSize={20} subtitle={BRAND.product} />
          </div>

          <div
            className="mb-8 grid grid-cols-2 rounded-2xl border p-1"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: colors.borderLight }}
            role="tablist"
            aria-label="Authentication mode"
          >
            {(['login', 'signup'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={auth.mode === tab}
                onClick={() => auth.switchMode(tab)}
                className="rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer"
                style={{
                  backgroundColor: auth.mode === tab ? colors.surfaceElevated : 'transparent',
                  color: auth.mode === tab ? colors.text : colors.textMuted,
                  boxShadow: auth.mode === tab ? '0 4px 16px rgba(0,0,0,0.35)' : 'none',
                }}
              >
                {tab === 'login' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>

          <div className="mb-6">
            <h2
              className="text-2xl font-bold tracking-tight"
              style={{ color: colors.text, fontFamily: 'Manrope, Inter, sans-serif' }}
            >
              {auth.mode === 'login' ? 'Welcome back' : 'Create your workspace'}
            </h2>
            <p className="mt-1.5 text-sm" style={{ color: colors.textSecondary }}>
              {auth.mode === 'login'
                ? 'Sign in to access your models, studios, and API keys.'
                : 'Set up your account to start running local inference.'}
            </p>
          </div>

          <SsoButtons activeTooltip={auth.ssoTooltip} onSelect={auth.triggerSsoTooltip} />

          <div className="relative mb-6 flex items-center">
            <div className="flex-1 border-t" style={{ borderColor: colors.borderLight }} />
            <span
              className="px-3 text-[11px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: colors.textMuted }}
            >
              or continue with email
            </span>
            <div className="flex-1 border-t" style={{ borderColor: colors.borderLight }} />
          </div>

          <form onSubmit={auth.handleSubmit} className="space-y-4" noValidate>
            {auth.mode === 'signup' && (
              <Input
                label="Full name"
                type="text"
                placeholder="Alex Morgan"
                value={auth.name}
                onChange={(e) => auth.setName(e.target.value)}
                leftIcon={<User size={16} />}
                error={auth.errors.name}
                autoComplete="name"
              />
            )}

            <Input
              label="Email address"
              type="email"
              placeholder="you@domain.com"
              value={auth.email}
              onChange={(e) => auth.setEmail(e.target.value)}
              leftIcon={<Mail size={16} />}
              error={auth.errors.email}
              autoComplete="email"
            />

            <div className="space-y-2">
              <Input
                label="Password"
                type={auth.showPassword ? 'text' : 'password'}
                placeholder={
                  auth.mode === 'signup' ? 'Create a strong password' : 'Enter your password'
                }
                value={auth.password}
                onChange={(e) => auth.setPassword(e.target.value)}
                leftIcon={<Lock size={16} />}
                error={auth.errors.password}
                autoComplete={auth.mode === 'signup' ? 'new-password' : 'current-password'}
                rightElement={
                  <button
                    type="button"
                    onClick={() => auth.setShowPassword((prev) => !prev)}
                    aria-label={auth.showPassword ? 'Hide password' : 'Show password'}
                    className="p-1 transition-opacity hover:opacity-100 opacity-70 cursor-pointer"
                    style={{ color: colors.textSecondary }}
                  >
                    {auth.showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
              />
              {auth.mode === 'signup' && auth.password && (
                <PasswordStrengthBar strength={auth.strength} />
              )}
            </div>

            {auth.mode === 'signup' && (
              <Input
                label="Confirm password"
                type={auth.showConfirmPassword ? 'text' : 'password'}
                placeholder="Re-enter your password"
                value={auth.confirmPassword}
                onChange={(e) => auth.setConfirmPassword(e.target.value)}
                leftIcon={<Lock size={16} />}
                error={auth.errors.confirmPassword}
                autoComplete="new-password"
                rightElement={
                  <button
                    type="button"
                    onClick={() => auth.setShowConfirmPassword((prev) => !prev)}
                    aria-label={auth.showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="p-1 transition-opacity hover:opacity-100 opacity-70 cursor-pointer"
                    style={{ color: colors.textSecondary }}
                  >
                    {auth.showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
              />
            )}

            {auth.mode === 'login' ? (
              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={auth.rememberMe}
                    onClick={() => auth.setRememberMe((prev) => !prev)}
                    className="flex h-4 w-4 items-center justify-center rounded border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: auth.rememberMe ? colors.primaryAction : 'transparent',
                      borderColor: auth.rememberMe ? colors.primaryAction : colors.border,
                      color: colors.primaryActionForeground,
                    }}
                  >
                    {auth.rememberMe && <Check size={11} strokeWidth={3} />}
                  </button>
                  <span style={{ color: colors.textSecondary }}>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={auth.handleRecover}
                  className="text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer"
                  style={{ color: colors.info }}
                >
                  Forgot password?
                </button>
              </div>
            ) : (
              <label className="flex items-start gap-2.5 pt-1 text-xs cursor-pointer select-none">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={auth.acceptTerms}
                  onClick={() => auth.setAcceptTerms((prev) => !prev)}
                  className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: auth.acceptTerms ? colors.primaryAction : 'transparent',
                    borderColor: auth.acceptTerms ? colors.primaryAction : colors.border,
                    color: colors.primaryActionForeground,
                  }}
                >
                  {auth.acceptTerms && <Check size={11} strokeWidth={3} />}
                </button>
                <span className="leading-relaxed" style={{ color: colors.textSecondary }}>
                  I agree to the workspace Terms of Service and Privacy Policy.
                </span>
              </label>
            )}

            {auth.errors.form && (
              <div
                className="rounded-xl border px-3.5 py-2.5 text-xs font-medium"
                style={{
                  backgroundColor: colors.dangerSoft,
                  borderColor: 'rgba(251, 113, 133, 0.3)',
                  color: colors.dangerLight,
                }}
              >
                {auth.errors.form}
              </div>
            )}

            {auth.statusMessage && (
              <div
                className="rounded-xl border px-3.5 py-2.5 text-xs font-medium"
                style={{
                  backgroundColor: colors.infoSoft,
                  borderColor: 'rgba(122, 162, 255, 0.25)',
                  color: colors.info,
                }}
              >
                {auth.statusMessage}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={auth.isSubmitting}
              rightIcon={!auth.isSubmitting ? <ArrowRight size={16} /> : undefined}
              className="mt-2"
            >
              {auth.mode === 'login' ? 'Sign in to workspace' : 'Create account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs" style={{ color: colors.textMuted }}>
            {auth.mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => auth.switchMode(auth.mode === 'login' ? 'signup' : 'login')}
              className="font-semibold transition-opacity hover:opacity-80 cursor-pointer"
              style={{ color: colors.text }}
            >
              {auth.mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </ScreenBackground>
  );
}
