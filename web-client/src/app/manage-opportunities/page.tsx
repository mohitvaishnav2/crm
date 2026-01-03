'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import LeftSidebar from '../left-sidebar/page';
import Header from '../../components/Header';

export default function ManageOpportunitiesPage() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState('Manage Opportunities');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleNavClick = (navTitle: string) => {
    setActiveNav(navTitle);

    const routes: { [key: string]: string } = {
      'Dashboard': '/dashboard',
      'Email Campaigns': '/email-campaigns',
      'Smart Views': '/smart-views',
      'Manage Patients': '/manage-patients',
      'Manage Opportunities': '/manage-opportunities',
      'Manage Activities': '/manage-activities',
      'Manage Tasks': '/manage-tasks',
      'Manage Lists': '/manage-lists',
    };

    if (routes[navTitle]) {
      router.push(routes[navTitle]);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      <LeftSidebar
        activeNav={activeNav}
        onNavClick={handleNavClick}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        searchQuery={searchQuery}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} onSearch={handleSearch} />
        <main className="flex-1 overflow-y-auto bg-white">
          {/* Content will be added here */}
        </main>
      </div>
    </div>
  );
}