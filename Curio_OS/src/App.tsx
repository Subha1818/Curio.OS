import { Suspense, lazy } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { VoidProvider } from './context/VoidContext';
import { MusicProvider } from './context/MusicContext';
import { useIsMobile } from './hooks/useIsMobile';

const DesktopShell = lazy(() => import('./DesktopShell'));
const MobileShell = lazy(() => import('./mobile/MobileShell'));

export function App() {
  const isMobile = useIsMobile();

  return (
    <VoidProvider>
      <MusicProvider>
        <Suspense fallback={<div className="w-screen h-[100dvh] bg-slate-950" />}>
          {isMobile ? <MobileShell /> : <DesktopShell />}
        </Suspense>
        <Analytics />
      </MusicProvider>
    </VoidProvider>
  );
}

export default App;
