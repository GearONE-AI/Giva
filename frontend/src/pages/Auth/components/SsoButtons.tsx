import React from 'react';
import { useTheme } from '../../../theme';
import { Button } from '../../../components/common/Button';

interface SsoButtonsProps {
  activeTooltip: 'google' | 'github' | null;
  onSelect: (provider: 'google' | 'github') => void;
}

export const SsoButtons: React.FC<SsoButtonsProps> = ({ activeTooltip, onSelect }) => {
  const { colors } = useTheme();

  const renderTooltip = (provider: 'google' | 'github') =>
    activeTooltip === provider ? (
      <div
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-[220px] -translate-x-1/2 rounded-lg border px-3 py-1.5 text-center text-[11px] font-medium shadow-xl backdrop-blur-md"
        style={{
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.borderHover,
          color: colors.text,
        }}
      >
        This method is not available right now.
      </div>
    ) : null;

  return (
    <div className="grid grid-cols-2 gap-3 mb-6">
      <div className="relative">
        {renderTooltip('google')}
        <Button
          type="button"
          variant="outline"
          fullWidth
          onClick={() => onSelect('google')}
          className="h-11 text-xs font-semibold"
          leftIcon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.18v2.73h5.51c-.24 1.4-1.62 4.1-5.51 4.1-3.32 0-6.03-2.75-6.03-6.13s2.71-6.13 6.03-6.13c1.89 0 3.16.81 3.88 1.5l2.64-2.54C16.99 3.04 14.8 2 12.17 2 6.64 2 2.17 6.48 2.17 12s4.47 10 10 10c5.77 0 9.6-4.05 9.6-9.77 0-.66-.07-1.16-.42-1.13Z"
              />
            </svg>
          }
        >
          Google
        </Button>
      </div>

      <div className="relative">
        {renderTooltip('github')}
        <Button
          type="button"
          variant="outline"
          fullWidth
          onClick={() => onSelect('github')}
          className="h-11 text-xs font-semibold"
          leftIcon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.05-.01-1.91-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"
              />
            </svg>
          }
        >
          GitHub
        </Button>
      </div>
    </div>
  );
};
