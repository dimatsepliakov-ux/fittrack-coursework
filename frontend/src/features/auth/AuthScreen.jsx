import React, { useState } from 'react';

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === 'register';
  const isLogin = mode === 'login';
  const isForgot = mode === 'forgot';
  const isReset = mode === 'reset';

  async function submit(event) {
    event.preventDefault(); setError(''); setMessage(''); setSubmitting(true);
    let path; let payload;
    if (isForgot) { path = '/api/auth/forgot-password'; payload = { email }; }
    else if (isReset) { path = '/api/auth/reset-password'; payload = { email, code, password }; }
    else { path = `/api/auth/${mode}`; payload = { username, email, password }; }
    try {
      const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Не удалось выполнить запрос.');
      if (isForgot) { setMode('reset'); setMessage(result.message); }
      else if (isReset) { setMode('login'); setPassword(''); setCode(''); setMessage(result.message); }
      else onAuthenticated(result);
    } catch (requestError) { setError(requestError.message || 'Не удалось подключиться к серверу.'); }
    finally { setSubmitting(false); }
  }

  function changeMode(nextMode) { setMode(nextMode); setError(''); setMessage(''); }
  const heading = isRegister ? 'Создать аккаунт' : isForgot ? 'Восстановление пароля' : isReset ? 'Введите код из письма' : 'С возвращением';
  const subtitle = isRegister ? 'Зарегистрируйтесь, чтобы начать вести дневник.' : isForgot ? 'Отправим одноразовый код на почту, указанную при регистрации.' : isReset ? `Код отправлен на ${email}. Он действует 10 минут.` : 'Войдите, чтобы открыть свой дневник питания.';

  return <main className="auth-shell"><section className="auth-card">
    <div className="auth-brand-panel"><div className="auth-brand-mark">F</div><span className="eyebrow">FITTRACK · ДНЕВНИК ПИТАНИЯ</span><h1>Питайся осознанно.<br />Следи за прогрессом.</h1><p>Личный дневник питания, продуктов и полезных привычек.</p><div className="auth-room-pills"><span>КБЖУ</span><span>Рацион</span><span>Прогресс</span></div><div className="auth-brand-foot">Ваши данные доступны после входа в аккаунт</div></div>
    <div className="auth-form-panel"><div className="auth-heading"><span className="eyebrow">ЛИЧНЫЙ КАБИНЕТ</span><h2>{heading}</h2><p>{subtitle}</p></div>
      {(isLogin || isRegister) && <div className="auth-tabs" role="tablist" aria-label="Режим авторизации"><button type="button" role="tab" aria-selected={isLogin} className={isLogin ? 'active' : ''} onClick={() => changeMode('login')}>Вход</button><button type="button" role="tab" aria-selected={isRegister} className={isRegister ? 'active' : ''} onClick={() => changeMode('register')}>Регистрация</button></div>}
      <form className="auth-form" onSubmit={submit}>
        {isRegister && <label className="auth-field"><span>Имя</span><input value={username} onChange={(event) => setUsername(event.target.value)} minLength={2} maxLength={30} autoComplete="name" placeholder="Ваше имя" required /></label>}
        {(isLogin || isRegister || isForgot) && <label className="auth-field"><span>Email</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} autoComplete="email" placeholder="name@example.com" required /></label>}
        {isReset && <><label className="auth-field"><span>Код из письма</span><input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} pattern="\d{6}" minLength={6} maxLength={6} placeholder="6 цифр" required /></label><label className="auth-field"><span>Новый пароль</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={72} autoComplete="new-password" placeholder="Не менее 8 символов" required /></label></>}
        {(isLogin || isRegister) && <label className="auth-field"><span>Пароль</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={isRegister ? 8 : undefined} maxLength={72} autoComplete={isRegister ? 'new-password' : 'current-password'} placeholder={isRegister ? 'Не менее 8 символов' : 'Ваш пароль'} required /></label>}
        {error && <div className="auth-error" role="alert">{error}</div>}{message && <div className="auth-message" role="status">{message}</div>}
        <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Подождите…' : isRegister ? 'Создать аккаунт' : isForgot ? 'Отправить код' : isReset ? 'Изменить пароль' : 'Войти'}<span>↗</span></button>
      </form>
      {isLogin && <button className="auth-text-button" type="button" onClick={() => changeMode('forgot')}>Забыли пароль?</button>}
      {isReset && <button className="auth-text-button" type="button" onClick={() => changeMode('forgot')}>Отправить новый код</button>}
      {!isLogin && !isRegister && <button className="auth-back" type="button" onClick={() => changeMode('login')}>← Вернуться ко входу</button>}
      {(isLogin || isRegister) && <p className="auth-security-note">Пароль хранится в базе в виде криптографического хеша.</p>}
    </div>
  </section></main>;
}
