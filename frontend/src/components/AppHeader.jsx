import React from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Flame } from 'lucide-react';
import CalendarPopover from '../features/history/CalendarPopover.jsx';
import { displayDate, pluralDays } from '../shared/format.js';

export default function AppHeader({
  selectedDate, today, streak, apiOnline, calendarOpen, calendarMonth, daysWithEntries,
  onShiftDate, onSelectDate, onToggleCalendar, onCloseCalendar, onChangeMonth,
}) {
  const statusClass = apiOnline === true ? 'is-online' : apiOnline === false ? 'is-offline' : 'is-checking';
  const statusText = apiOnline === true ? 'API и PostgreSQL подключены' : apiOnline === false ? 'Сервер или база данных недоступны' : 'Проверяем подключение…';

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <div className="hero-copy">
          <p className="hero-kicker">FITTRACK · ДНЕВНИК ПИТАНИЯ</p>
          <h1>Дневник питания и КБЖУ</h1>
          <p className="hero-description">Планируй приёмы пищи, следи за балансом и сохраняй прогресс каждый день.</p>
          <div className="hero-indicators">
            <div className="api-status"><span className={`status-dot ${statusClass}`} />{statusText}</div>
            <span className="streak-badge"><Flame size={14} /> {streak} {pluralDays(streak)} подряд</span>
          </div>
        </div>
        <div className="hero-date">
          <span>ДНЕВНИК ЗА ДЕНЬ</span>
          <div className="date-switch">
            <button aria-label="Предыдущий день" onClick={() => onShiftDate(-1)}><ArrowLeft size={17} /></button>
            <div className="calendar-anchor">
              <button className="date-label" aria-label="Открыть календарь" aria-expanded={calendarOpen} onClick={onToggleCalendar}>
                <CalendarDays size={17} />
                <span>{selectedDate === today ? 'Сегодня' : displayDate(new Date(`${selectedDate}T12:00:00`))}</span>
              </button>
              {calendarOpen && (
                <CalendarPopover
                  month={calendarMonth}
                  selectedDate={selectedDate}
                  today={today}
                  daysWithEntries={daysWithEntries}
                  onPrevMonth={() => onChangeMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}
                  onNextMonth={() => onChangeMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}
                  onSelectDate={(iso) => { onSelectDate(iso); onCloseCalendar(); }}
                  onToday={() => { onSelectDate(today); onChangeMonth(new Date()); onCloseCalendar(); }}
                />
              )}
            </div>
            <button aria-label="Следующий день" onClick={() => onShiftDate(1)}><ArrowRight size={17} /></button>
            <button className="calendar-button" title="Вернуться к сегодняшнему дню" onClick={() => onSelectDate(today)}><CalendarDays size={17} /></button>
          </div>
        </div>
      </div>
    </header>
  );
}
