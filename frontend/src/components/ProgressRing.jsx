import { Flame } from 'lucide-react';

export default function ProgressRing({ value, goal }) {
  const percent = Math.min(100, Math.round((Number(value) / Math.max(1, Number(goal))) * 100));
  return <div className="ring" style={{ '--progress': `${percent * 3.6}deg` }}><div className="ring-center"><Flame size={18} /><strong>{percent}%</strong></div></div>;
}

