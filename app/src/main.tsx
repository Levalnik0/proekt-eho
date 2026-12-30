/**
 * Проект «Эхо». © 2026 Лиана Валеева (Liana Valeeva). Все права защищены.
 * Копирование, изменение и распространение без письменного согласия автора запрещены.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource-variable/nunito/wght.css';
import './theme.css';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import { reloadUpdated } from './justUpdated';
import { RestReminder } from './rest/RestNote';

// Новая версия подхватывается сама и проверяется раз в час. Иначе после
// публикации человек видел бы старую версию из кэша до следующего запуска.
registerSW({
  immediate: true,
  onNeedReload: reloadUpdated,
  onRegistered(registration) {
    if (registration) setInterval(() => registration.update(), 60 * 60 * 1000);
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
      <RestReminder />
    </ErrorBoundary>
  </StrictMode>,
);
