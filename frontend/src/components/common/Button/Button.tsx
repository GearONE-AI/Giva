import React from 'react';
import { Loader2 } from 'lucide-react';
import { useTheme } from '../../../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'accent' | 'glass';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className = '',
  style,
  ...props
}) => {
  const { mode, colors } = useTheme();
  const isDark = mode === 'dark';

  const sizeClasses: Record<ButtonSize, string> = {
    xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-md font-medium',
    sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg font-semibold',
    md: 'h-10 px-4 text-sm gap-2 rounded-xl font-semibold',
    lg: 'h-12 px-6 text-base gap-2.5 rounded-xl font-bold',
  };

  const getVariantStyles = (): { className: string; inlineStyle: React.CSSProperties } => {
    switch (variant) {
      case 'primary':
        return {
          className: 'shadow-sm active:scale-[0.98] transition-all duration-150',
          inlineStyle: {
            backgroundColor: colors.primaryAction,
            color: colors.primaryActionForeground,
            border: `1px solid ${colors.primaryActionBorder}`,
          },
        };
      case 'accent':
        return {
          className: 'shadow-sm active:scale-[0.98] transition-all duration-150',
          inlineStyle: {
            backgroundColor: colors.accent,
            color: colors.accentForeground,
            border: `1px solid ${colors.accent}`,
          },
        };
      case 'secondary':
        return {
          className: 'active:scale-[0.98] transition-all duration-150',
          inlineStyle: {
            backgroundColor: colors.cardElevated,
            color: colors.text,
            border: `1px solid ${colors.border}`,
          },
        };
      case 'outline':
        return {
          className: 'active:scale-[0.98] transition-all duration-150 hover:bg-white/5',
          inlineStyle: {
            backgroundColor: 'transparent',
            color: colors.text,
            border: `1px solid ${colors.border}`,
          },
        };
      case 'glass':
        return {
          className: 'backdrop-blur-md active:scale-[0.98] transition-all duration-150',
          inlineStyle: {
            backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)',
            color: colors.text,
            border: `1px solid ${colors.border}`,
          },
        };
      case 'danger':
        return {
          className: 'active:scale-[0.98] transition-all duration-150',
          inlineStyle: {
            backgroundColor: colors.dangerSoft,
            color: colors.danger,
            border: `1px solid ${colors.danger}40`,
          },
        };
      case 'ghost':
      default:
        return {
          className: 'hover:bg-white/5 active:scale-[0.98] transition-all duration-150',
          inlineStyle: {
            backgroundColor: 'transparent',
            color: colors.textSecondary,
          },
        };
    }
  };

  const { className: variantClass, inlineStyle } = getVariantStyles();

  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center select-none cursor-pointer disabled:opacity-45 disabled:pointer-events-none disabled:cursor-not-allowed ${
        fullWidth ? 'w-full' : ''
      } ${sizeClasses[size]} ${variantClass} ${className}`}
      style={{ ...inlineStyle, ...style }}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="animate-spin" size={size === 'xs' ? 12 : size === 'sm' ? 14 : 16} />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
};
