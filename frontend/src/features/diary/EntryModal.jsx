import React, { useState } from 'react';
import { Search } from 'lucide-react';
import MacroFields from '../../components/MacroFields.jsx';
import ModalFrame from '../../components/ModalFrame.jsx';
import { MEALS, blankFood } from '../../shared/constants.js';
import { fmt, portionTotals, quantityValue } from '../../shared/format.js';
import { createFood } from '../foods/api.js';
import { createEntry, updateEntry } from './api.js';

export default function EntryModal({ initialForm, foods, selectedDate, onClose, onSaved }) {
  const [entryForm, setEntryForm] = useState(initialForm);
  const [entrySearch, setEntrySearch] = useState('');
  const [entryManual, setEntryManual] = useState(false);
  const [manualFood, setManualFood] = useState(blankFood);
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  const entryFoodMatches = foods.filter((food) => food.name.toLocaleLowerCase('ru').includes(entrySearch.trim().toLocaleLowerCase('ru')));
  const selectedEntryFood = foods.find((food) => String(food.id) === String(entryForm.foodId));
  const portion = selectedEntryFood ? portionTotals(selectedEntryFood, entryForm.quantity || 0) : null;

  async function saveEntry(event) {
    event.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      let foodId = Number(entryForm.foodId);
      if (entryManual && !entryForm.id) {
        const createdFood = await createFood({
          name: manualFood.name.trim(),
          calories: Number(manualFood.calories),
          protein: Number(manualFood.protein),
          fat: Number(manualFood.fat),
          carbs: Number(manualFood.carbs),
        });
        foodId = createdFood.id;
      }
      const payload = { foodId, mealType: entryForm.mealType, quantity: Number(entryForm.quantity) };
      if (entryForm.id) await updateEntry(entryForm.id, { ...payload, eatenAt: entryForm.eatenAt });
      else await createEntry({ ...payload, eatenAt: `${selectedDate}T12:00:00` });
      await onSaved();
    } catch (e) {
      setModalError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalFrame eyebrow="ДНЕВНИК ПИТАНИЯ" title={entryForm.id ? 'Изменить запись' : 'Добавить в дневник'} onClose={onClose}>
      <form onSubmit={saveEntry}>
        {!entryForm.id && (
          <div className="mode-switch">
            <button type="button" className={!entryManual ? 'selected' : ''} onClick={() => setEntryManual(false)}>Из каталога</button>
            <button type="button" className={entryManual ? 'selected' : ''} onClick={() => setEntryManual(true)}>Ввести вручную</button>
          </div>
        )}
        {entryManual && !entryForm.id && (
          <>
            <label>
              Название продукта
              <div className="input-with-count">
                <input autoFocus required maxLength={120} placeholder="Например, домашний суп" value={manualFood.name} onChange={(e) => setManualFood({ ...manualFood, name: e.target.value })} />
                <span>{manualFood.name.length}/120</span>
              </div>
            </label>
            <MacroFields values={manualFood} onChange={(key, value) => setManualFood({ ...manualFood, [key]: value })} />
            <p className="form-hint">КБЖУ на 100 г · максимум: 1 000 ккал и 100 г каждого нутриента</p>
          </>
        )}
        {!entryManual && (
          <label className="food-search-label">
            Продукт
            <div className="food-search-control">
              <Search size={16} />
              <input type="search" placeholder="Начни вводить, например, авокадо" value={entrySearch} onChange={(e) => setEntrySearch(e.target.value)} aria-label="Поиск продукта" />
            </div>
            {(!selectedEntryFood || entrySearch.trim()) && entryFoodMatches.length > 0 && (
              <div className="food-suggestions" role="listbox" aria-label="Продукты из каталога">
                {entryFoodMatches.map((food) => (
                  <button type="button" role="option" aria-selected={String(food.id) === String(entryForm.foodId)} key={food.id} onClick={() => { setEntryForm({ ...entryForm, foodId: String(food.id) }); setEntrySearch(''); }}>
                    <span><strong>{food.name}</strong><small>Б {fmt(food.protein)} г · Ж {fmt(food.fat)} г · У {fmt(food.carbs)} г</small></span>
                    <b>{fmt(food.calories)} ккал / 100 г</b>
                  </button>
                ))}
              </div>
            )}
            {entrySearch.trim() && !entryFoodMatches.length && <span className="form-hint">В каталоге ничего не найдено. Проверь название или добавь свой продукт в каталог.</span>}
          </label>
        )}
        {!entryManual && selectedEntryFood && (
          <div className="selected-food-summary">
            <strong>{selectedEntryFood.name}</strong>
            <span>На 100 г: {fmt(selectedEntryFood.calories)} ккал · Б {fmt(selectedEntryFood.protein)} · Ж {fmt(selectedEntryFood.fat)} · У {fmt(selectedEntryFood.carbs)}</span>
            <span>В порции {fmt(entryForm.quantity || 0)} г: {fmt(portion.calories)} ккал · Б {fmt(portion.protein)} · Ж {fmt(portion.fat)} · У {fmt(portion.carbs)}</span>
            <button type="button" onClick={() => setEntryForm({ ...entryForm, foodId: '' })}>Выбрать другой продукт</button>
          </div>
        )}
        <div className="form-two">
          <label>
            Приём пищи
            <select required value={entryForm.mealType} onChange={(e) => setEntryForm({ ...entryForm, mealType: e.target.value })}>
              <option value="" disabled>Выбери приём пищи</option>
              {MEALS.map((meal) => <option value={meal.id} key={meal.id}>{meal.title}</option>)}
            </select>
          </label>
          <label>
            Количество, г
            <input type="text" inputMode="numeric" maxLength={6} pattern="[1-9][0-9]{0,5}" required value={entryForm.quantity} onChange={(e) => setEntryForm({ ...entryForm, quantity: quantityValue(e.target.value) })} />
          </label>
        </div>
        {modalError && <p className="modal-error" role="alert">{modalError}</p>}
        <div className="modal-actions">
          <button type="button" className="cancel-button" onClick={onClose}>Отмена</button>
          <button type="submit" className="primary-button" disabled={saving || (!entryManual && (!foods.length || !entryForm.foodId))}>{saving ? 'Сохраняем…' : entryForm.id ? 'Сохранить' : 'Добавить запись'}</button>
        </div>
        {!foods.length && !entryManual && !entryForm.id && <p className="form-hint">Каталог пока пуст. Добавь продукт вручную или создай его в каталоге.</p>}
      </form>
    </ModalFrame>
  );
}
