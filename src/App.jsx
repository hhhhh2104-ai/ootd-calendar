import { useEffect } from 'react';
import { useStore, startApp } from './store.js';
import { useRoute } from './router.js';
import { Toast, BusyOverlay, ConnectBanner, BottomNav, ExitDialog } from './components/ui.jsx';
import AddSheet from './components/AddSheet.jsx';
import CalendarScreen from './screens/CalendarScreen.jsx';
import DayDetailScreen from './screens/DayDetailScreen.jsx';
import UploadScreen from './screens/UploadScreen.jsx';
import SettingsScreen from './screens/SettingsScreen.jsx';
import WelcomeScreen from './screens/WelcomeScreen.jsx';
import SearchScreen from './screens/SearchScreen.jsx';

export default function App() {
  const s = useStore();
  const route = useRoute();

  useEffect(() => {
    startApp();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.name, route.date]);

  if (s.phase === 'loading') return <div className="splash" />;

  if (s.phase === 'welcome') {
    return (
      <>
        <WelcomeScreen />
        <ExitDialog />
        <Toast />
      </>
    );
  }

  let screen;
  if (route.name === 'day') {
    screen = <DayDetailScreen key={route.date} date={route.date} initialIndex={Number(route.query.i) || 0} />;
  } else if (route.name === 'upload') {
    screen = <UploadScreen />;
  } else if (route.name === 'settings') {
    screen = <SettingsScreen />;
  } else if (route.name === 'search') {
    screen = <SearchScreen />;
  } else {
    screen = <CalendarScreen monthParam={route.query.m} />;
  }

  return (
    <div className="app">
      {/* 구글 로그인은 1시간마다 만료된다. 앱을 연 뒤 처음 화면을 누를 때 자동으로 다시 연결하고,
          그게 실패했거나 아직 안 받은 사진을 불러와야 할 때만 달력 위에 띠를 띄운다. */}
      {!s.connected && !s.demo && (s.photoAuthNeeded || s.connectFailed) && route.name === 'calendar' && (
        <ConnectBanner />
      )}
      {screen}
      <BottomNav active={route.name} />
      <AddSheet />
      <BusyOverlay />
      <ExitDialog />
      <Toast />
    </div>
  );
}
