import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { WEEKDAYS } from '../../shared/constants.js';
import { dateStr, displayDate, monthDays } from '../../shared/format.js';

export default function CalendarPopover({ month, selectedDate, today, daysWithEntries, onPrevMonth, onNextMonth, onSelectDate, onToday }) {
  return (
    <div className="calendar-popover">
      <div className="calendar-head">
        <button aria-label="Предыдущий месяц" onClick={onPrevMonth}><ArrowLeft size={15} /></button>
        <strong>{new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(month)}</strong>
        <button aria-label="Следующий месяц" onClick={onNextMonth}><ArrowRight size={15} /></button>
      </div>
      <div className="calendar-grid calendar-weekdays">{WEEKDAYS.map((day) => <span key={day}>{day}</span>)}</div>
      <div className="calendar-grid">
        {monthDays(month).map((day) => {
          const iso = dateStr(day);
          const inMonth = day.getMonth() === month.getMonth();
          return (
            <button
              key={iso}
              className={`${inMonth ? '' : 'outside-month'} ${iso === selectedDate ? 'selected-day' : ''} ${iso === today ? 'today-day' : ''} ${daysWithEntries.has(iso) ? 'has-entries' : ''}`}
              aria-label={`${displayDate(day)}${daysWithEntries.has(iso) ? ', есть записи' : ''}`}
              aria-pressed={iso === selectedDate}
              onClick={() => onSelectDate(iso)}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
      <button className="calendar-today" onClick={onToday}>Перейти к сегодняшнему дню</button>
    </div>
  );
}
