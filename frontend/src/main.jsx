import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import AuthScreen from './features/auth/AuthScreen.jsx';
import './styles.css';
import './modal.css';
import './features.css';

function Application() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem('fittrack_token');
    if (!token) { setReady(true); return; }
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } }).then(async (response) => {
      if (!response.ok) throw new Error('Сессия истекла');
      const result = await response.json(); setSession(result.user);
    }).catch(() => localStorage.removeItem('fittrack_token')).finally(() => setReady(true));
  }, []);
  function signIn(result) { localStorage.setItem('fittrack_token', result.token); setSession(result.user); }
  function signOut() { localStorage.removeItem('fittrack_token'); setSession(null); }
  if (!ready) return <div className="auth-loading">Загружаем FitTrack…</div>;
  return session ? <App user={session} onLogout={signOut} /> : <AuthScreen onAuthenticated={signIn} />;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><Application /></React.StrictMode>);
