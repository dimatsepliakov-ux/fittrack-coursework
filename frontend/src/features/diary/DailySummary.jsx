import React from 'react';
import { Apple, Beef, Flame, Wheat } from 'lucide-react';
import ProgressRing from '../../components/ProgressRing.jsx';
import { fmt } from '../../shared/format.js';

const MACROS = [
  { key: 'protein', label: 'Белки', color: 'green', Icon: Beef },
  { key: 'fat', label: 'Жиры', color: 'orange', Icon: Apple },
  { key: 'carbs', label: 'Углеводы', color: 'purple', Icon: Wheat },
];

export default function DailySummary({ summary, goals, onOpenGoals }) {
  return (
    <section className="progress-section" aria-label="Сводка за день">
      <div className="section-heading">
        <div>
          <div className="eyebrow">ТВОЙ ПРОГРЕСС</div>
          <h2 className="section-title">КБЖУ за день</h2>
        </div>
        <div className="heading-actions">
          <span className="day-count">{summary.entries || 0} записей</span>
          <button className="small-outline" onClick={onOpenGoals}>Мои нормы</button>
        </div>
      </div>
      <div className="summary-grid">
        <div className="calorie-card panel stats-summary">
          <div className="card-top"><span>КАЛОРИИ</span><span className="flame-badge"><Flame size={17} /></span></div>
          <div className="calorie-content">
            <ProgressRing value={summary.calories} goal={goals.calories} />
            <div>
              <div className="calorie-total">{fmt(summary.calories)} <small>ккал</small></div>
              <p>из {fmt(goals.calories)} ккал</p>
              <div className="calorie-track"><span style={{ width: `${Math.min(100, summary.calories / goals.calories * 100)}%` }} /></div>
              <div className="remaining">{Math.max(0, goals.calories - Math.round(summary.calories))} ккал осталось</div>
            </div>
          </div>
        </div>
        {MACROS.map(({ key, label, color, Icon }) => (
          <div className={`macro-card panel ${color}`} key={key}>
            <div className="macro-head"><span>{label}</span><span className="macro-icon"><Icon size={16} /></span></div>
            <div className="macro-value">{fmt(summary[key])}<small> г</small></div>
            <div className="macro-goal">из {goals[key]} г</div>
            <div className="macro-track"><span style={{ width: `${Math.min(100, Number(summary[key]) / goals[key] * 100)}%` }} /></div>
            <div className="macro-foot"><span>Суточная норма</span><strong>{Math.round(Number(summary[key]) / goals[key] * 100)}%</strong></div>
          </div>
        ))}
      </div>
    </section>
  );
}
