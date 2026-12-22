import { Play, Filter, LightbulbOff, Layers, Sigma, Merge, ChartColumn, Table2, Blocks, Funnel, BookOpenCheck, Trophy, Award } from 'lucide-react';

// Each badge uses an icon related to what it rewards (filter, join, funnel, etc.).
const ICONS = { Play, Filter, LightbulbOff, Layers, Sigma, Merge, ChartColumn, Table2, Blocks, Funnel, BookOpenCheck, Trophy };

export default function BadgeIcon({ name, size = 20 }) {
  const Icon = ICONS[name] || Award;
  return <Icon size={size} aria-hidden="true" />;
}
