import React from 'react';
import { SessionProvider } from './store/SessionContext';
import { DAW } from './components/DAW/DAW';

export default function App() {
  return (
    <SessionProvider>
      <DAW />
    </SessionProvider>
  );
}
