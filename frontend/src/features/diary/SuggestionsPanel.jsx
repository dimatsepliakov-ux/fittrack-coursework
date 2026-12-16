import React, { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { fmt } from '../../shared/format.js';

export default function SuggestionsPanel({ foods, goals, summary, onAdd }) {
  const suggestions = useMemo(() => {
    const proteinLeft = Math.max(0, Number(goals.protein) - Number(summary.protein));
    const caloriesLeft = Math.max(0, Number(goals.calories) - Number(summary.calories));
    const proteinMode = proteinLeft >= 15;
    return [...foods].sort((a, b) => proteinMode
      ? Number(b.protein) - Number(a.protein) || Number(a.calories) - Number(b.calories)
      : Number(a.calories) - Number(b.calories)).slice(0, 3).map((food) => ({
      ...food,
      reason: proteinMode ? `${fmt(food.protein)} г белка на 100 г` : `${fmt(food.calories)} ккал на 100 г`,
      grams: Math.max(1, Math.min(300, proteinMode && Number(food.protein) > 0
        ? Math.floor(proteinLeft / Number(food.protein) * 100)
        : Number(food.calories) > 0 ? Math.floor(caloriesLeft / Number(food.calories) * 100) : 100)),
    }));
  }, [foods, goals, summary]);

  return (
    <section className="feature-panel panel">
      <div className="feature-heading">
        <div>
          <div className="eyebrow">ИДЕИ НА СЕГОДНЯ</div>
          <h2>Подобрать по остатку</h2>
        </div>
      </div>
      <p className="feature-help">Подсказки учитывают твои цели и уже записанное за день.</p>
      <div className="suggestion-list">
        {suggestions.map((food) => (
          <div className="suggestion-row" key={food.id}>
            <div className="recipe-info">
              <strong>{food.name}</strong>
              <span>{food.reason} · порция {food.grams} г</span>
            </div>
            <button className="catalog-add" title={`Записать ${food.name}`} aria-label={`Записать ${food.name}`} onClick={() => onAdd(food)}><Plus size={16} /></button>
          </div>
        ))}
        {!suggestions.length && <p className="empty-feature">Добавь продукты в каталог, чтобы получить подсказки.</p>}
      </div>
    </section>
  );
}
