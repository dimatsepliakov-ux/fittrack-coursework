import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import ModalFrame from '../../components/ModalFrame.jsx';
import { quantityValue } from '../../shared/format.js';
import { saveRecipe as saveRecipeRequest } from './api.js';

export default function RecipeModal({ recipe, foods, onClose, onSaved }) {
  const [recipeName, setRecipeName] = useState(recipe?.name ?? '');
  const [recipeItems, setRecipeItems] = useState(recipe?.items?.length
    ? recipe.items.map((item) => ({ foodId: String(item.foodId), quantity: String(item.quantity) }))
    : [{ foodId: foods[0] ? String(foods[0].id) : '', quantity: '100' }]);
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      await saveRecipeRequest(recipe?.id ?? null, {
        name: recipeName.trim(),
        items: recipeItems.map((item) => ({ foodId: Number(item.foodId), quantity: Number(item.quantity) })),
      });
      await onSaved();
    } catch (e) {
      setModalError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalFrame eyebrow="СОХРАНЁННОЕ БЛЮДО" title={recipe?.id ? 'Изменить блюдо' : 'Новое блюдо'} onClose={onClose}>
      <form onSubmit={submit}>
        <label>
          Название блюда
          <div className="input-with-count">
            <input autoFocus required maxLength={120} placeholder="Например, овсянка с ягодами" value={recipeName} onChange={(e) => setRecipeName(e.target.value)} />
            <span>{recipeName.length}/120</span>
          </div>
        </label>
        <div className="recipe-editor-head">
          <strong>Продукты и количество</strong>
          <button type="button" className="small-outline" disabled={recipeItems.length >= 30} onClick={() => setRecipeItems([...recipeItems, { foodId: foods[0] ? String(foods[0].id) : '', quantity: '100' }])}><Plus size={14} /> Добавить</button>
        </div>
        <div className="recipe-editor">
          {recipeItems.map((item, index) => (
            <div className="recipe-edit-row" key={index}>
              <select required value={item.foodId} onChange={(e) => setRecipeItems(recipeItems.map((row, i) => i === index ? { ...row, foodId: e.target.value } : row))}>
                <option value="" disabled>Выберите продукт</option>
                {foods.map((food) => <option value={food.id} key={food.id}>{food.name}</option>)}
              </select>
              <label className="recipe-quantity">
                <input type="text" inputMode="numeric" maxLength={6} required value={item.quantity} onChange={(e) => setRecipeItems(recipeItems.map((row, i) => i === index ? { ...row, quantity: quantityValue(e.target.value) } : row))} />
                <span>г</span>
              </label>
              <button type="button" className="recipe-delete" aria-label="Убрать продукт" disabled={recipeItems.length <= 1} onClick={() => setRecipeItems(recipeItems.filter((_, i) => i !== index))}><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
        {!foods.length && <p className="form-hint">Сначала добавь хотя бы один продукт в каталог.</p>}
        {modalError && <p className="modal-error" role="alert">{modalError}</p>}
        <div className="modal-actions">
          <button type="button" className="cancel-button" onClick={onClose}>Отмена</button>
          <button type="submit" className="primary-button" disabled={saving || !foods.length}>{saving ? 'Сохраняем…' : recipe?.id ? 'Сохранить изменения' : 'Сохранить блюдо'}</button>
        </div>
      </form>
    </ModalFrame>
  );
}
