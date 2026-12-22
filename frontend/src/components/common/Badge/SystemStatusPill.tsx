import React from 'react';
import { useTheme } from '../../../theme';

export interface SystemStatusPillProps {
  isOperational?: boolean;
  statusText?: string;
  className?: string;
}

export const SystemStatusPill: React.FC<SystemStatusPillProps> = ({
  isOperational = true,
  statusText,
  className = '',
}) => {
  const { colors } = useTheme();

  const label = statusText || (isOperational ? 'System Operational' : 'System Offline');

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 ${className}`}
      style={{
        backgroundColor: isOperational ? colors.successSoft : colors.dangerSoft,
        color: colors.text,
      }}
    >
      <span className="relative flex h-2 w-2">
        {isOperational && (
          <span
            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
            style={{ backgroundColor: colors.success }}
          />
        )}
        <span
          className="relative inline-flex rounded-full h-2 w-2"
          style={{ backgroundColor: isOperational ? colors.success : colors.danger }}
        />
      </span>
      <span className="text-[11px] font-medium">{label}</span>
    </div>
  );
};
