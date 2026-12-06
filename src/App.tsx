import { useState } from 'react';
import { TabBar } from './components/TabBar';
import { HomeScreen } from './screens/HomeScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ProgramScreen } from './screens/ProgramScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { TrainScreen } from './screens/TrainScreen';
import type { SessionType } from './types';

export type TabKey = 'home' | 'program' | 'train' | 'progress' | 'profile';

function App() {
  const [tab, setTab] = useState<TabKey>('home');
  const [pendingStart, setPendingStart] = useState<SessionType | null>(null);

  function startSession(type: SessionType) {
    setPendingStart(type);
    setTab('train');
  }

  function resumeSession() {
    setTab('train');
  }

  return (
    <>
      {tab === 'home' && <HomeScreen onStartSession={startSession} />}
      {tab === 'program' && <ProgramScreen />}
      {tab === 'train' && (
        <TrainScreen pendingStart={pendingStart} onPendingConsumed={() => setPendingStart(null)} />
      )}
      {tab === 'progress' && <ProgressScreen onResumeSession={resumeSession} />}
      {tab === 'profile' && <ProfileScreen />}
      <TabBar active={tab} onChange={setTab} />
    </>
  );
}

export default App;
