import React, { useMemo } from 'react';
import { goalKeys, METRIC_LABELS } from '../../shared/constants.js';
import { fmt, shiftDate, shortDate } from '../../shared/format.js';

export default function HistoryChart({ history, historyDays, historyMetric, selectedDate, goals, onDaysChange, onMetricChange }) {
  const historyPoints = useMemo(() => Array.from({ length: historyDays }, (_, index) => {
    const date = shiftDate(selectedDate, index - historyDays + 1);
    const point = history.find((day) => day.date === date);
    return { date, value: Number(point?.[historyMetric] || 0) };
  }), [history, historyDays, historyMetric, selectedDate]);

  const metricName = historyMetric === 'calories' ? 'калорий' : 'КБЖУ';

  return (
    <section className="feature-panel panel chart-panel">
      <div className="feature-heading">
        <div>
          <div className="eyebrow">ИСТОРИЯ</div>
          <h2>Динамика питания</h2>
        </div>
        <div className="chart-controls">
          <button className={historyDays === 7 ? 'active' : ''} onClick={() => onDaysChange(7)}>7 дней</button>
          <button className={historyDays === 30 ? 'active' : ''} onClick={() => onDaysChange(30)}>30 дней</button>
        </div>
      </div>
      <div className="chart-metrics">
        {goalKeys.map((key) => (
          <button key={key} className={historyMetric === key ? 'active' : ''} onClick={() => onMetricChange(key)}>{METRIC_LABELS[key]}</button>
        ))}
      </div>
      <div className="chart-bars" role="img" aria-label={`График ${metricName} за ${historyDays} дней`}>
        {historyPoints.map((point) => {
          const max = Math.max(Number(goals[historyMetric]), ...historyPoints.map((p) => p.value), 1);
          return (
            <div className="chart-day" key={point.date} title={`${shortDate(point.date)}: ${fmt(point.value)} ${historyMetric === 'calories' ? 'ккал' : 'г'}`}>
              <div className="chart-track"><span style={{ height: `${Math.min(100, point.value / max * 100)}%` }} /></div>
              <small>{historyDays === 7 ? new Date(`${point.date}T12:00:00`).getDate() : shortDate(point.date)}</small>
            </div>
          );
        })}
      </div>
      <div className="chart-caption">{historyMetric === 'calories' ? 'ккал' : 'г'} за каждый день · норма отмечается в масштабе графика</div>
    </section>
  );
}
