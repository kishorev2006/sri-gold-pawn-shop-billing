import React from 'react';
import { NavLink } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export function Sidebar() {
  const { t } = useLanguage();

  const navItems = [
    { path: '/', label: t('dashboard'), icon: '📊' },
    { path: '/customers', label: t('customers'), icon: '👥' },
    { path: '/loans', label: t('loans'), icon: '📜' },
    { path: '/payments', label: t('payments'), icon: '💳' },
    { path: '/tasks', label: t('tasks'), icon: '✅' },
    { path: '/reports', label: t('reports'), icon: '📈' },
    { path: '/settings', label: t('settings'), icon: '⚙️' }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-badge">🪙</div>
        <div className="sidebar-brand-text">
          <span className="sidebar-brand-title">{t('app_name')}</span>
          <span className="sidebar-brand-sub">
            {t('app_subtitle') || 'Pawn Brokers & Gold Loan'}
          </span>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-footer-card">
          <div className="sidebar-status-beacon">
            <span className="beacon-dot"></span>
            <span>{t('offline_desktop')}</span>
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.7rem', marginTop: '4px' }}>
            SQLite 3 Local • v1.0.0
          </div>
        </div>
      </div>
    </aside>
  );
}

