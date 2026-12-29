import React from 'react';
import { useTheme } from '../../../theme';
import type { PasswordStrength } from '../hooks/useAuthForm';

interface PasswordStrengthBarProps {
  strength: PasswordStrength;
}

export const PasswordStrengthBar: React.FC<PasswordStrengthBarProps> = ({ strength }) => {
  const { colors } = useTheme();

  return (
    <div className="space-y-1.5 px-0.5">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className="h-1 rounded-full transition-colors duration-200"
            style={{
              backgroundColor:
                strength.score >= level ? strength.color : 'rgba(255,255,255,0.08)',
            }}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span style={{ color: colors.textMuted }}>Password strength</span>
        <span className="font-semibold" style={{ color: strength.color }}>
          {strength.label}
        </span>
      </div>
    </div>
  );
};
