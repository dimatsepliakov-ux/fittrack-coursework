import React, { useMemo } from 'react';
import { CirclePlus, Leaf, Pencil, Plus, Trash2 } from 'lucide-react';
import { MEALS } from '../../shared/constants.js';
import { fmt } from '../../shared/format.js';

export default function MealList({ entries, onAdd, onEdit, onDelete, onCopyPrevious }) {
  const grouped = useMemo(() => Object.fromEntries(MEALS.map((meal) => [meal.id, entries.filter((entry) => entry.mealType === meal.id)])), [entries]);

  return (
    <section className="meal-column panel">
      <div className="section-heading">
        <div>
          <div className="eyebrow">ДНЕВНИК</div>
          <h2 className="section-title">Приёмы пищи</h2>
        </div>
        <div className="heading-actions">
          <button className="small-outline" onClick={onCopyPrevious}>Копировать вчера</button>
          <button className="outline-button" onClick={() => onAdd('')}><Plus size={16} /> Добавить еду</button>
        </div>
      </div>
      <div className="meal-list">
        {MEALS.map(({ id, title, time, Icon }) => {
          const mealEntries = grouped[id] || [];
          const calories = mealEntries.reduce((sum, entry) => sum + Number(entry.totalCalories), 0);
          return (
            <article className={`meal-card ${mealEntries.length ? 'has-items' : ''}`} key={id}>
              <div className="meal-heading">
                <div className={`meal-icon ${id}`}><Icon size={19} /></div>
                <div className="meal-title"><strong>{title}</strong><span>{time}</span></div>
                <div className="meal-calories">{fmt(calories)} <small>ккал</small></div>
                <button className="add-round" title={`Добавить: ${title}`} aria-label={`Добавить: ${title}`} onClick={() => onAdd(id)}><Plus size={17} /></button>
              </div>
              {mealEntries.length > 0 ? (
                <div className="food-rows">
                  {mealEntries.map((entry) => (
                    <div className="food-row" key={entry.id}>
                      <div className="food-thumb"><Leaf size={17} /></div>
                      <div className="food-name">
                        <strong>{entry.name}</strong>
                        <span>{fmt(entry.quantity)} г · Б {fmt(entry.totalProtein)} · Ж {fmt(entry.totalFat)} · У {fmt(entry.totalCarbs)}</span>
                      </div>
                      <strong className="food-kcal">{fmt(entry.totalCalories)} <small>ккал</small></strong>
                      <div className="row-actions">
                        <button title="Изменить" aria-label="Изменить запись" onClick={() => onEdit(id, entry)}><Pencil size={14} /></button>
                        <button title="Удалить" aria-label="Удалить запись" onClick={() => onDelete(entry.id)}><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <button className="empty-meal" onClick={() => onAdd(id)}><CirclePlus size={17} /><span>Добавить продукты</span><small>—</small></button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
