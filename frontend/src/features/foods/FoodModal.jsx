import React, { useState } from 'react';
import MacroFields from '../../components/MacroFields.jsx';
import ModalFrame from '../../components/ModalFrame.jsx';
import { createFood, updateFood } from './api.js';

export default function FoodModal({ initialFood, onClose, onSaved }) {
  const [foodForm, setFoodForm] = useState(initialFood);
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  async function saveFood(event) {
    event.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      const payload = {
        name: foodForm.name,
        calories: Number(foodForm.calories),
        protein: Number(foodForm.protein),
        fat: Number(foodForm.fat),
        carbs: Number(foodForm.carbs),
      };
      if (foodForm.id) await updateFood(foodForm.id, payload);
      else await createFood(payload);
      await onSaved();
    } catch (e) {
      setModalError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalFrame eyebrow="КАТАЛОГ ПРОДУКТОВ" title={foodForm.id ? 'Изменить продукт' : 'Новый продукт'} onClose={onClose}>
      <form onSubmit={saveFood}>
        <label>
          Название продукта
          <div className="input-with-count">
            <input autoFocus required maxLength={120} placeholder="Например, авокадо" value={foodForm.name} onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })} />
            <span>{foodForm.name.length}/120</span>
          </div>
        </label>
        <MacroFields values={foodForm} onChange={(key, value) => setFoodForm({ ...foodForm, [key]: value })} />
        <p className="form-hint">На 100 г · максимум 1 000 ккал и 100 г для белков, жиров и углеводов</p>
        {modalError && <p className="modal-error" role="alert">{modalError}</p>}
        <div className="modal-actions">
          <button type="button" className="cancel-button" onClick={onClose}>Отмена</button>
          <button type="submit" className="primary-button" disabled={saving}>{saving ? 'Сохраняем…' : foodForm.id ? 'Сохранить изменения' : 'Добавить продукт'}</button>
        </div>
      </form>
    </ModalFrame>
  );
}
