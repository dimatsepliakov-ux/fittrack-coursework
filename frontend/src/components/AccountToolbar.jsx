import React from 'react';

export default function AccountToolbar({ username, onLogout }) {
  return (
    <div className="account-toolbar">
      <span>Вы вошли как <strong>{username}</strong></span>
      <button onClick={onLogout}>Выйти</button>
    </div>
  );
}
