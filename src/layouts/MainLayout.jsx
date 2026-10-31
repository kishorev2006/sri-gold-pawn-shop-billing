import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useLanguage } from '../context/LanguageContext';

export function MainLayout() {
  const location = useLocation();
  const { t } = useLanguage();

  const getPageTitle = (pathname) => {
    switch (pathname) {
      case '/':
        return t('page_dashboard');
      case '/customers':
        return t('page_customers');
      case '/loans':
        return t('page_loans');
      case '/payments':
        return t('page_payments');
      case '/tasks':
        return t('page_tasks');
      case '/reports':
        return t('page_reports');
      case '/settings':
        return t('page_settings');
      default:
        return t('app_name');
    }
  };

  const currentTitle = getPageTitle(location.pathname);

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-wrapper">
        <Header title={currentTitle} />
        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

