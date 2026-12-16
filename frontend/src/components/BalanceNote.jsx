import React from 'react';
import { Activity } from 'lucide-react';

export default function BalanceNote() {
  return (
    <div className="side-note panel panel--soft">
      <div className="side-note-icon"><Activity size={18} /></div>
      <div>
        <h3>Баланс складывается из привычек</h3>
        <p>Записывай еду в течение дня и возвращайся к своим целям без лишней строгости.</p>
      </div>
    </div>
  );
}
