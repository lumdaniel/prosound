import {
  Activity,
  AudioWaveform,
  Bot,
  BookOpen,
  Boxes,
  Calculator,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  ListOrdered,
  NotebookPen,
  Settings,
  SlidersHorizontal,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  description: string;
  keywords?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, description: 'Projects, sessions and quick access' },
    ],
  },
  {
    label: 'Console',
    items: [
      { to: '/m32', label: 'Midas M32', icon: SlidersHorizontal, description: 'Channels, stagebox, outputs, DCA & mute groups', keywords: 'mixer console channel strip stagebox dca mute bus matrix' },
      { to: '/fx', label: 'FX Library', icon: Sparkles, description: 'Reverb, delay and dynamics reference', keywords: 'effects reverb delay compressor gate insert send' },
      { to: '/eq', label: 'EQ & Dynamics', icon: AudioWaveform, description: 'Interactive EQ and compressor lab', keywords: 'equaliser equalizer frequency q compressor gate hpf' },
    ],
  },
  {
    label: 'Production',
    items: [
      { to: '/events', label: 'Events', icon: CalendarDays, description: 'Event projects and planning', keywords: 'church concert corporate project gig' },
      { to: '/input-lists', label: 'Stage Input Lists', icon: ListOrdered, description: 'Drag-and-drop input list builder', keywords: 'input list channel list stage plot pdf' },
      { to: '/soundcheck', label: 'Soundcheck', icon: ClipboardCheck, description: 'Interactive soundcheck assistant', keywords: 'checklist line check feedback' },
      { to: '/inventory', label: 'Equipment', icon: Boxes, description: 'Equipment inventory database', keywords: 'gear microphones speakers cables' },
    ],
  },
  {
    label: 'Learn & Tools',
    items: [
      { to: '/knowledge', label: 'Knowledge Centre', icon: BookOpen, description: 'Audio engineering library', keywords: 'gain staging phase polarity feedback phantom di' },
      { to: '/calculators', label: 'Calculators', icon: Calculator, description: 'dB, wavelength, delay, impedance, SPL', keywords: 'decibel wavelength delay impedance crossover spl' },
      { to: '/assistant', label: 'AI Assistant', icon: Bot, description: 'Sound engineering assistant', keywords: 'ai chat help troubleshoot' },
      { to: '/notes', label: 'Notes', icon: NotebookPen, description: 'Project notes', keywords: 'notes memo' },
    ],
  },
  {
    label: 'System',
    items: [{ to: '/settings', label: 'Settings & Backup', icon: Settings, description: 'Theme, AI, backup and restore', keywords: 'theme backup export import preferences' }],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV.flatMap((g) => g.items);

export const QUICK_ACTIONS: { label: string; to: string; icon: LucideIcon; tone: 'accent' | 'amber' | 'led' | 'violet' }[] = [
  { label: 'New Event', to: '/events?new=1', icon: CalendarDays, tone: 'accent' },
  { label: 'M32 Channel Setup', to: '/m32', icon: SlidersHorizontal, tone: 'amber' },
  { label: 'Effects Reference', to: '/fx', icon: Sparkles, tone: 'violet' },
  { label: 'Stage Input List', to: '/input-lists', icon: ListOrdered, tone: 'led' },
  { label: 'Soundcheck Checklist', to: '/soundcheck', icon: ClipboardCheck, tone: 'accent' },
  { label: 'Audio Calculator', to: '/calculators', icon: Calculator, tone: 'amber' },
];

export const ActivityIcon = Activity;
