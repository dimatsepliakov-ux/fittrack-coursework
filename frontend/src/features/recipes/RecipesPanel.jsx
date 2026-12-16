import React from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { MEALS } from '../../shared/constants.js';
import { fmt } from '../../shared/format.js';

export default function RecipesPanel({ recipes, mealType, onMealTypeChange, onCreate, onEdit, onApply, onDelete }) {
  return (
    <section className="feature-panel panel">
      <div className="feature-heading">
        <div>
          <div className="eyebrow">МОИ БЛЮДА</div>
          <h2>Сохранённые блюда</h2>
        </div>
        <button className="icon-button" aria-label="Сохранить блюдо" title="Сохранить блюдо" onClick={onCreate}><Plus size={18} /></button>
      </div>
      <p className="feature-help">Сохрани набор продуктов и добавляй его в дневник одним нажатием.</p>
      <div className="recipe-controls">
        <select aria-label="Приём пищи для блюда" value={mealType} onChange={(e) => onMealTypeChange(e.target.value)}>
          {MEALS.map((meal) => <option value={meal.id} key={meal.id}>{meal.title}</option>)}
        </select>
      </div>
      <div className="recipe-list">
        {recipes.map((recipe) => (
          <div className="recipe-row" key={recipe.id}>
            <div className="recipe-info">
              <strong>{recipe.name}</strong>
              <span>{fmt(recipe.calories)} ккал · Б {fmt(recipe.protein)} · Ж {fmt(recipe.fat)} · У {fmt(recipe.carbs)}</span>
            </div>
            <button className="recipe-edit" title="Изменить блюдо" aria-label={`Изменить блюдо ${recipe.name}`} onClick={() => onEdit(recipe)}><Pencil size={14} /></button>
            <button className="catalog-add" title="Добавить блюдо в дневник" aria-label={`Добавить блюдо ${recipe.name}`} onClick={() => onApply(recipe)}><Plus size={16} /></button>
            <button className="recipe-delete" title="Удалить блюдо" aria-label={`Удалить блюдо ${recipe.name}`} onClick={() => onDelete(recipe)}><Trash2 size={14} /></button>
          </div>
        ))}
        {!recipes.length && <p className="empty-feature">Здесь появятся твои сохранённые блюда.</p>}
      </div>
    </section>
  );
}
