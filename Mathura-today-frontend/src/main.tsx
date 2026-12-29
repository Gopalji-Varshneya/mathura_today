import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { NewsroomProvider } from './context/NewsroomContext.tsx';
import './index.css';

// Needed for Android's Share menu (HTTPS only)
if ('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <NewsroomProvider>
          <App />
        </NewsroomProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
);
