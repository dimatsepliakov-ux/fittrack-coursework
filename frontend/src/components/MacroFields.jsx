import React from 'react';
import { macroInputValue } from '../shared/format.js';

const FIELDS = [['calories', 'Калории'], ['protein', 'Белки'], ['fat', 'Жиры'], ['carbs', 'Углеводы']];

export default function MacroFields({ values, onChange }) {
  return (
    <div className="form-four">
      {FIELDS.map(([key, title]) => (
        <label key={key}>
          {title}
          <div className="number-input-wrap">
            <input
              type="text"
              inputMode="decimal"
              maxLength={key === 'calories' ? 7 : 6}
              required
              placeholder="0"
              value={values[key]}
              onChange={(e) => onChange(key, macroInputValue(e.target.value, key, values[key]))}
            />
            <span>{key === 'calories' ? 'ккал' : 'г'}</span>
          </div>
        </label>
      ))}
    </div>
  );
}
