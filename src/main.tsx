import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { capturerPagePrerendue } from './lib/page-prerendue';
import { startConversionEvents } from './lib/conversion-events';
import { trackEvent } from './lib/analytics';
import { demarrerCodeCreateur } from './lib/createur';

const racine = document.getElementById('root')!;
capturerPagePrerendue(racine);
startConversionEvents(trackEvent);
demarrerCodeCreateur(window.location.search, document);

ReactDOM.createRoot(racine).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
