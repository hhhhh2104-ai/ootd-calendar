import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { initBack } from './back.js';
import { showExitPrompt, initAutoConnect, getState } from './store.js';
import { initUpdateCheck } from './update.js';
import { goHome, parseRoute } from './router.js';
import './styles.css';

initBack(showExitPrompt);
initAutoConnect();

// 백그라운드에 10분 넘게 있다가 다시 켜면 메인 달력(오늘이 있는 달)으로 돌아간다.
// 사진을 올리는 중이거나 메뉴·팝업이 열려 있으면 그대로 둔다.
const RESUME_HOME_MS = 10 * 60 * 1000;
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    hiddenAt = Date.now();
    return;
  }
  if (!hiddenAt || Date.now() - hiddenAt < RESUME_HOME_MS) return;
  hiddenAt = 0;
  const s = getState();
  if (s.busy || s.addSheet || s.exitPrompt) return;
  if (document.querySelector('.sheet, .overlay, .dialog')) return;
  if (parseRoute(location.hash).name === 'upload') return;
  goHome();
});

createRoot(document.getElementById('root')).render(<App />);

// 배포된 앱에서만: 새 버전 자동 확인
if (import.meta.env.PROD) initUpdateCheck();

// 배포된 앱에서만 서비스 워커 등록 (홈 화면 설치, 빠른 실행용)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
      .catch(() => {});
  });
}
