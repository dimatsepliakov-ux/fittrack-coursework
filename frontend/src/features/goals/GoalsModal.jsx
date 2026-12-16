import React, { useState } from 'react';
import ModalFrame from '../../components/ModalFrame.jsx';
import { EMPTY_GOAL_PROFILE, goalKeys, goalProfileStorageKey } from '../../shared/constants.js';
import { estimateGoals } from './calculateGoals.js';
import { saveGoals as saveGoalsRequest } from './api.js';

export default function GoalsModal({ goals, userId, onClose, onSaved }) {
  const [goalForm, setGoalForm] = useState(() => Object.fromEntries(goalKeys.map((key) => [key, String(goals[key])])));
  const [goalProfile, setGoalProfile] = useState(() => {
    try {
      const savedProfile = JSON.parse(localStorage.getItem(goalProfileStorageKey(userId)) || 'null');
      return savedProfile ? { ...EMPTY_GOAL_PROFILE, ...savedProfile } : EMPTY_GOAL_PROFILE;
    } catch {
      return EMPTY_GOAL_PROFILE;
    }
  });
  const [goalEstimate, setGoalEstimate] = useState('');
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  function calculatePersonalGoals() {
    const result = estimateGoals(goalProfile);
    if (result.error) {
      setModalError(result.error);
      setGoalEstimate('');
      return;
    }
    setGoalForm(result.goals);
    setModalError('');
    setGoalEstimate(result.estimate);
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      const saved = await saveGoalsRequest(Object.fromEntries(goalKeys.map((key) => [key, Number(goalForm[key])])));
      if (Number(goalProfile.age) >= 18 && Number(goalProfile.height) && Number(goalProfile.weight) && Number(goalProfile.targetWeight)) {
        localStorage.setItem(goalProfileStorageKey(userId), JSON.stringify(goalProfile));
      }
      await onSaved(Object.fromEntries(goalKeys.map((key) => [key, Number(saved[key])])));
    } catch (e) {
      setModalError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalFrame eyebrow="МОИ ЦЕЛИ" title="Нормы на день" onClose={onClose}>
      <form onSubmit={submit}>
        <p className="form-hint">Задай пол, возраст, рост, вес и желаемый вес. FitTrack оценит дневную цель, а значения КБЖУ ты сможешь поправить.</p>
        <div className="goal-profile-fields">
          <label>Пол
            <select value={goalProfile.sex} onChange={(e) => setGoalProfile({ ...goalProfile, sex: e.target.value })}>
              <option value="female">Женский</option>
              <option value="male">Мужской</option>
            </select>
          </label>
          <label>Возраст, лет<input type="number" min="18" max="100" placeholder="Например, 25" value={goalProfile.age} onChange={(e) => setGoalProfile({ ...goalProfile, age: e.target.value })} /></label>
          <label>Рост, см<input type="number" min="120" max="230" placeholder="Например, 175" value={goalProfile.height} onChange={(e) => setGoalProfile({ ...goalProfile, height: e.target.value })} /></label>
          <label>Текущий вес, кг<input type="number" min="30" max="300" step="0.1" placeholder="Например, 80" value={goalProfile.weight} onChange={(e) => setGoalProfile({ ...goalProfile, weight: e.target.value })} /></label>
          <label>Желаемый вес, кг<input type="number" min="30" max="300" step="0.1" placeholder="Например, 75" value={goalProfile.targetWeight} onChange={(e) => setGoalProfile({ ...goalProfile, targetWeight: e.target.value })} /></label>
          <label className="goal-activity">Уровень активности
            <select value={goalProfile.activity} onChange={(e) => setGoalProfile({ ...goalProfile, activity: e.target.value })}>
              <option value="1.2">Низкий: мало движения</option>
              <option value="1.375">Небольшой: тренировки 1–3 раза в неделю</option>
              <option value="1.55">Средний: тренировки 3–5 раз в неделю</option>
              <option value="1.725">Высокий: активные тренировки 6–7 раз в неделю</option>
            </select>
          </label>
        </div>
        <button type="button" className="small-outline goal-calculate" onClick={calculatePersonalGoals}>Рассчитать нормы</button>
        {goalEstimate && <p className="goal-estimate" role="status">{goalEstimate}</p>}
        <p className="form-hint goal-method-note">Ориентировочная оценка для взрослых по Mifflin–St Jeor и уровню активности; КБЖУ распределены как 20% белков, 30% жиров и остаток углеводов. Это не медицинская рекомендация. <a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" target="_blank" rel="noreferrer">Источник формулы</a>.</p>
        <div className="goal-fields">
          {[['calories', 'Калории', 'ккал'], ['protein', 'Белки', 'г'], ['fat', 'Жиры', 'г'], ['carbs', 'Углеводы', 'г']].map(([key, title, unit]) => (
            <label key={key}>
              {title}
              <div className="number-input-wrap">
                <input type="number" min="1" max={key === 'calories' ? 10000 : 1000} step="1" required value={goalForm[key]} onChange={(e) => setGoalForm({ ...goalForm, [key]: e.target.value })} />
                <span>{unit}</span>
              </div>
            </label>
          ))}
        </div>
        {modalError && <p className="modal-error" role="alert">{modalError}</p>}
        <div className="modal-actions">
          <button type="button" className="cancel-button" onClick={onClose}>Отмена</button>
          <button type="submit" className="primary-button" disabled={saving}>{saving ? 'Сохраняем…' : 'Сохранить нормы'}</button>
        </div>
      </form>
    </ModalFrame>
  );
}
