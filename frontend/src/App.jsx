import React, { useCallback, useEffect, useState } from 'react';
import { Leaf, LoaderCircle, X } from 'lucide-react';
import AccountToolbar from './components/AccountToolbar.jsx';
import AppHeader from './components/AppHeader.jsx';
import BalanceNote from './components/BalanceNote.jsx';
import DailySummary from './features/diary/DailySummary.jsx';
import EntryModal from './features/diary/EntryModal.jsx';
import MealList from './features/diary/MealList.jsx';
import SuggestionsPanel from './features/diary/SuggestionsPanel.jsx';
import { copyEntries, deleteEntry, getEntries, getHealth, getSummary } from './features/diary/api.js';
import CatalogPanel from './features/foods/CatalogPanel.jsx';
import FoodModal from './features/foods/FoodModal.jsx';
import { getFoods } from './features/foods/api.js';
import GoalsModal from './features/goals/GoalsModal.jsx';
import { getGoals } from './features/goals/api.js';
import { getCalendar, getHistory, getStreak } from './features/history/api.js';
import HistoryChart from './features/history/HistoryChart.jsx';
import RecipeModal from './features/recipes/RecipeModal.jsx';
import RecipesPanel from './features/recipes/RecipesPanel.jsx';
import { applyRecipe as applyRecipeRequest, deleteRecipe as deleteRecipeRequest, getRecipes } from './features/recipes/api.js';
import { DEFAULT_GOALS, blankFood, goalKeys } from './shared/constants.js';
import { dateStr, displayDate, shiftDate } from './shared/format.js';

function App({ user, onLogout }) {
  const [selectedDate, setSelectedDate] = useState(dateStr(new Date()));
  const [foods, setFoods] = useState([]);
  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState({ calories: 0, protein: 0, fat: 0, carbs: 0, entries: 0 });
  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [recipes, setRecipes] = useState([]);
  const [recipesMealType, setRecipesMealType] = useState('breakfast');
  const [history, setHistory] = useState([]);
  const [historyDays, setHistoryDays] = useState(7);
  const [historyMetric, setHistoryMetric] = useState('calories');
  const [streak, setStreak] = useState(0);
  const [daysWithEntries, setDaysWithEntries] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [entryDraft, setEntryDraft] = useState(null);
  const [foodDraft, setFoodDraft] = useState(null);
  const [recipeDraft, setRecipeDraft] = useState(null);
  const [apiOnline, setApiOnline] = useState(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [foodList, dayEntries, daySummary, savedGoals, savedRecipes, currentStreak] = await Promise.all([
        getFoods(), getEntries(selectedDate), getSummary(selectedDate),
        getGoals(), getRecipes(), getStreak(),
      ]);
      setFoods(foodList);
      setEntries(dayEntries);
      setSummary(daySummary);
      setGoals(Object.fromEntries(goalKeys.map((key) => [key, Number(savedGoals[key])])));
      setRecipes(savedRecipes);
      setStreak(currentStreak.days);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const status = await getHealth();
        if (active) setApiOnline(status.database === 'connected');
      } catch {
        if (active) setApiOnline(false);
      }
    };
    check();
    const timer = window.setInterval(check, 15000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    const to = selectedDate;
    const from = shiftDate(to, -(historyDays - 1));
    getHistory(from, to).then(setHistory).catch((e) => setError(e.message));
  }, [selectedDate, historyDays]);

  useEffect(() => {
    if (!calendarOpen) return;
    getCalendar(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1)
      .then((days) => setDaysWithEntries(new Set(days.map((day) => day.date))))
      .catch((e) => setError(e.message));
  }, [calendarOpen, calendarMonth]);

  function closeModal() { setModal(null); }

  async function refreshAfterSave() {
    setModal(null);
    await load();
  }

  function openEntry(mealType, entry = null, preset = null) {
    setEntryDraft(entry
      ? { foodId: String(entry.foodId), mealType: entry.mealType, quantity: String(Math.round(Number(entry.quantity))), id: entry.id, eatenAt: entry.eatenAt }
      : { foodId: preset?.foodId || '', mealType: mealType || '', quantity: preset?.quantity ?? 100 });
    setModal('entry');
  }

  function openFood(food = null) {
    setFoodDraft(food
      ? { name: food.name, calories: food.calories, protein: food.protein, fat: food.fat, carbs: food.carbs, id: food.id }
      : blankFood);
    setModal('food');
  }

  function openRecipe(recipe = null) {
    setRecipeDraft(recipe);
    setModal('recipe');
  }

  async function handleApplyRecipe(recipe) {
    try {
      await applyRecipeRequest(recipe.id, recipesMealType, `${selectedDate}T12:00:00`);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleDeleteRecipe(recipe) {
    if (!window.confirm(`Удалить сохранённое блюдо «${recipe.name}»?`)) return;
    try {
      await deleteRecipeRequest(recipe.id);
      setRecipes(await getRecipes());
    } catch (e) {
      setError(e.message);
    }
  }

  async function copyPreviousDay() {
    const fromDate = shiftDate(selectedDate, -1);
    if (!window.confirm(`Скопировать записи за ${displayDate(new Date(`${fromDate}T12:00:00`))} в выбранный день?`)) return;
    try {
      const result = await copyEntries(fromDate, selectedDate);
      await load();
      if (!result.copied) setError('За предыдущий день нет записей для копирования.');
    } catch (e) {
      setError(e.message);
    }
  }

  async function removeEntry(id) {
    try {
      await deleteEntry(id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  const today = dateStr(new Date());

  return (
    <div className="app-shell" id="top">
      <AppHeader
        selectedDate={selectedDate}
        today={today}
        streak={streak}
        apiOnline={apiOnline}
        calendarOpen={calendarOpen}
        calendarMonth={calendarMonth}
        daysWithEntries={daysWithEntries}
        onShiftDate={(amount) => setSelectedDate(shiftDate(selectedDate, amount))}
        onSelectDate={setSelectedDate}
        onToggleCalendar={() => { setCalendarMonth(new Date(`${selectedDate}T12:00:00`)); setCalendarOpen(!calendarOpen); }}
        onCloseCalendar={() => setCalendarOpen(false)}
        onChangeMonth={setCalendarMonth}
      />
      <AccountToolbar username={user.username} onLogout={onLogout} />
      <main className="dashboard-layout" id="diary">
        {error && (
          <div className="alert">
            <span>{error}</span>
            <button aria-label="Закрыть сообщение" onClick={() => setError('')}><X size={17} /></button>
          </div>
        )}
        <div className="dashboard-column dashboard-column--left">
          <CatalogPanel foodCount={foods.length} onAddEntry={() => openEntry('')} onAddFood={() => openFood()} />
          <SuggestionsPanel foods={foods} goals={goals} summary={summary} onAdd={(food) => openEntry('snack', null, { foodId: String(food.id), quantity: food.grams })} />
          <RecipesPanel
            recipes={recipes}
            mealType={recipesMealType}
            onMealTypeChange={setRecipesMealType}
            onCreate={() => openRecipe()}
            onEdit={openRecipe}
            onApply={handleApplyRecipe}
            onDelete={handleDeleteRecipe}
          />
          <BalanceNote />
        </div>
        <div className="dashboard-column dashboard-column--main">
          {loading && <div className="loading-line"><LoaderCircle className="spin" size={17} /> Обновляем дневник…</div>}
          <DailySummary summary={summary} goals={goals} onOpenGoals={() => setModal('goals')} />
          <MealList entries={entries} onAdd={openEntry} onEdit={openEntry} onDelete={removeEntry} onCopyPrevious={copyPreviousDay} />
          <HistoryChart
            history={history}
            historyDays={historyDays}
            historyMetric={historyMetric}
            selectedDate={selectedDate}
            goals={goals}
            onDaysChange={setHistoryDays}
            onMetricChange={setHistoryMetric}
          />
          <footer className="page-footer"><span><Leaf size={15} /> Дневник питания и расчёт КБЖУ</span><span>Данные сохраняются автоматически</span></footer>
        </div>
      </main>
      {modal === 'entry' && entryDraft && (
        <EntryModal key={JSON.stringify(entryDraft)} initialForm={entryDraft} foods={foods} selectedDate={selectedDate} onClose={closeModal} onSaved={refreshAfterSave} />
      )}
      {modal === 'food' && foodDraft && (
        <FoodModal key={foodDraft.id || 'new-food'} initialFood={foodDraft} onClose={closeModal} onSaved={refreshAfterSave} />
      )}
      {modal === 'goals' && (
        <GoalsModal goals={goals} userId={user.id} onClose={closeModal} onSaved={(saved) => { setGoals(saved); setModal(null); }} />
      )}
      {modal === 'recipe' && (
        <RecipeModal key={recipeDraft?.id || 'new-recipe'} recipe={recipeDraft} foods={foods} onClose={closeModal} onSaved={async () => { setRecipes(await getRecipes()); setModal(null); }} />
      )}
    </div>
  );
}

export default App;
