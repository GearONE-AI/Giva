import type React from 'react';
import {
  Gauge,
  MessageSquare,
  Image as ImageIcon,
  Video,
  FolderOpen,
  // Layers,
  ListChecks,
  KeyRound,
  Settings,
} from 'lucide-react';

export interface NavItemDef {
  to: string;
  label: string;
  desc: string;
  icon: React.FC<{ size?: number; className?: string }>;
  badge?: string;
  badgeTone?: 'accent' | 'emerald';
}

export interface NavGroupDef {
  label: string;
  items: NavItemDef[];
}

export const navGroups: NavGroupDef[] = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', desc: 'Overview & system health', icon: Gauge }],
  },
  {
    label: 'Create',
    items: [
      { to: '/chat', label: 'AI Chat', desc: 'Stream with your local models', icon: MessageSquare, badge: 'Stream', badgeTone: 'accent' },
      { to: '/images', label: 'Image Studio', desc: 'Photorealistic image generation', icon: ImageIcon },
      { to: '/videos', label: 'Video Studio', desc: 'Cinematic video generation', icon: Video, badge: 'New', badgeTone: 'emerald' },
    ],
  },
  {
    label: 'Library',
    items: [
      { to: '/assets', label: 'Assets', desc: 'Generated images & videos', icon: FolderOpen },
      // { to: '/models', label: 'Model Registry', desc: 'Manage local AI weights', icon: Layers },
      { to: '/jobs', label: 'Job Queue', desc: 'Active execution monitoring', icon: ListChecks },
    ],
  },
  {
    label: 'Developers',
    items: [{ to: '/api', label: 'API Access', desc: 'REST endpoints & documentation', icon: KeyRound }],
  },
];

export const settingsNavItem: NavItemDef = {
  to: '/settings',
  label: 'Settings',
  desc: 'Chat, image & video defaults',
  icon: Settings,
};

export const allNavItems: NavItemDef[] = [...navGroups.flatMap((g) => g.items), settingsNavItem];
