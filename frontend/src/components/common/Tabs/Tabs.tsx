import React from 'react';
import { useTheme } from '../../../theme';

export interface TabItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className = '',
}) => {
  const { colors } = useTheme();

  return (
    <div
      className={`flex items-center gap-1 border-b overflow-x-auto no-scrollbar ${className}`}
      style={{ borderColor: colors.borderLight }}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 py-2.5 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer -mb-px ${
              isActive ? 'font-bold' : 'opacity-65 hover:opacity-100'
            }`}
            style={{
              borderColor: isActive ? colors.accent : 'transparent',
              color: isActive ? colors.text : colors.textSecondary,
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge && <span>{tab.badge}</span>}
          </button>
        );
      })}
    </div>
  );
};
