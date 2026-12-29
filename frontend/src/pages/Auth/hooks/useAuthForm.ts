import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../../api';

export type AuthMode = 'login' | 'signup';

export interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

export interface PasswordStrength {
  score: number;
  label: string;
  color: string;
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: '', color: 'transparent' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: '#fb7185' };
  if (score === 2) return { score: 2, label: 'Fair', color: '#f5a524' };
  if (score === 3) return { score: 3, label: 'Strong', color: '#7aa2ff' };
  return { score: 4, label: 'Excellent', color: '#34d399' };
}

export function useAuthForm() {
  const navigate = useNavigate();
  const location = useLocation();

  const initialMode: AuthMode = location.pathname === '/signup' ? 'signup' : 'login';
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [ssoTooltip, setSsoTooltip] = useState<'google' | 'github' | null>(null);

  useEffect(() => {
    setMode(location.pathname === '/signup' ? 'signup' : 'login');
    setErrors({});
    setStatusMessage(null);
  }, [location.pathname]);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const triggerSsoTooltip = (provider: 'google' | 'github') => {
    setSsoTooltip(provider);
    window.setTimeout(() => {
      setSsoTooltip((current) => (current === provider ? null : current));
    }, 3000);
  };

  const switchMode = (nextMode: AuthMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setErrors({});
    setStatusMessage(null);
    navigate(nextMode === 'signup' ? '/signup' : '/login', { replace: true });
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    const trimmedEmail = email.trim();

    if (mode === 'signup' && !name.trim()) {
      next.name = 'Enter your full name.';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Enter a valid email address.';
    }
    if (!password) {
      next.password = 'Enter your password.';
    } else if (mode === 'signup' && password.length < 8) {
      next.password = 'Use at least 8 characters.';
    }
    if (mode === 'signup' && confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (mode === 'signup' && !acceptTerms) {
      next.form = 'Please accept the terms to continue.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (mode === 'signup') {
        await api.auth.signup({ name: name.trim(), email: email.trim(), password });
        setPassword('');
        setConfirmPassword('');
        setStatusMessage('Account created successfully. Please sign in to continue.');
        setMode('login');
        navigate('/login', { replace: true });
        return;
      }

      const response = await api.auth.login({ email: email.trim(), password });
      if (response.access_token) {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('giva_access_token', response.access_token);
        if (response.refresh_token) {
          storage.setItem('giva_refresh_token', response.refresh_token);
        }
        setStatusMessage('Welcome back. Entering workspace...');
        setTimeout(() => navigate('/'), 400);
      } else {
        setErrors({ form: 'Unable to sign in. Please check your credentials and try again.' });
      }
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : 'Unable to complete request. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecover = async () => {
    if (!email.trim()) {
      setErrors({ email: 'Enter your email address first.' });
      return;
    }
    setErrors({});
    try {
      await api.auth.recover(email.trim());
      setStatusMessage('Password reset email sent. Check your inbox.');
    } catch (err) {
      setErrors({
        form:
          err instanceof Error ? err.message : 'Unable to send reset email. Please try again.',
      });
    }
  };

  return {
    mode,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    rememberMe,
    setRememberMe,
    acceptTerms,
    setAcceptTerms,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    isSubmitting,
    errors,
    statusMessage,
    ssoTooltip,
    strength,
    triggerSsoTooltip,
    switchMode,
    handleSubmit,
    handleRecover,
  };
}
