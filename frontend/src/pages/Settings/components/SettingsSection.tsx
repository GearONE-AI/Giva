import React from 'react';
import { useTheme } from '../../../theme';

interface SettingsSectionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  icon,
  title,
  description,
  badge,
  children,
}) => {
  const { colors } = useTheme();
  return (
    <section
      className="rounded-2xl p-5 sm:p-6 transition-colors"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.borderLight}`,
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: colors.primarySoft,
                color: colors.text,
                border: `1px solid ${colors.borderLight}`,
              }}
            >
              {icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-semibold tracking-tight" style={{ color: colors.text }}>
                  {title}
                </h3>
                {badge}
              </div>
              <p className="text-xs leading-relaxed mt-1" style={{ color: colors.textSecondary }}>
                {description}
              </p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-8 max-w-xl space-y-5">{children}</div>
      </div>
    </section>
  );
};
