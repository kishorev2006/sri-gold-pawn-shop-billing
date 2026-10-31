import React, { useEffect, useState } from 'react';
import { databaseService } from '../services/databaseService';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export function Header({ title }) {
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [dbStatus, setDbStatus] = useState({ connected: false, loading: true });

  useEffect(() => {
    let isMounted = true;
    async function checkDb() {
      try {
        const res = await databaseService.getStatus();
        if (isMounted) {
          if (res.success && res.data) {
            setDbStatus({ connected: res.data.connected, loading: false });
          } else {
            setDbStatus({ connected: false, loading: false });
          }
        }
      } catch (err) {
        if (isMounted) {
          setDbStatus({ connected: false, loading: false });
        }
      }
    }
    checkDb();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <header className="header">
      <div className="header-title-wrap">
        <h1 className="header-title">{title}</h1>
      </div>
      <div className="header-actions">
        {/* Theme Toggle (Light / Dark) */}
        <div className="segmented-toggle-container" title="Switch Theme">
          <button
            type="button"
            className={`segmented-btn ${theme === 'light' ? 'active' : ''}`}
            onClick={() => setTheme('light')}
            aria-label="Light Theme"
          >
            ☀️ Light
          </button>
          <button
            type="button"
            className={`segmented-btn ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => setTheme('dark')}
            aria-label="Dark Theme"
          >
            🌙 Dark
          </button>
        </div>

        {/* Language Toggle */}
        <div className="segmented-toggle-container" title={language === 'en' ? 'Switch to Tamil / தமிழ்' : 'Switch to English'}>
          <button
            type="button"
            className={`segmented-btn ${language === 'en' ? 'active' : ''}`}
            onClick={() => setLanguage('en')}
            aria-label="Switch to English"
          >
            🇬🇧 English
          </button>
          <button
            type="button"
            className={`segmented-btn ${language === 'ta' ? 'active' : ''}`}
            onClick={() => setLanguage('ta')}
            aria-label="Switch to Tamil"
          >
            🇮🇳 தமிழ்
          </button>
        </div>

        {/* Database Status */}
        <div
          className={`status-badge ${dbStatus.loading
              ? ''
              : dbStatus.connected
                ? 'connected'
                : 'disconnected'
            }`}
        >
          <span className="status-dot"></span>
          <span>
            {dbStatus.loading
              ? t('connecting_db')
              : dbStatus.connected
                ? t('sqlite_connected')
                : t('db_offline')}
          </span>
        </div>
      </div>
    </header>
  );
}

