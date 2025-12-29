'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import LeftSidebar from '../left slidbar/page';

// --- Icons ---
const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-text-light">
    <path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const MenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="stroke-current">
    <path d="M3 12H21M3 6H21M3 18H21" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const Header = ({ onMenuClick }: { onMenuClick: () => void }) => (
  <header className="h-[80px] bg-bg-white border-b border-border-grey flex items-center px-6 justify-between flex-shrink-0 sticky top-0 z-30">
    <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="lg:hidden p-2 -ml-2 text-text-dark hover:bg-bg-light rounded-md">
            <MenuIcon />
        </button>
        <h1 className="text-xl lg:text-2xl font-normal text-text-dark hidden sm:block">Welcome, Manish Kumar</h1>
    </div>

    <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div className="hidden md:flex w-[320px] h-12 bg-bg-light border border-border-grey rounded-xl items-center px-4 focus-within:border-primary-blue focus-within:ring-2 focus-within:ring-primary-blue/20 transition-all">
            <SearchIcon />
            <input 
                type="text" 
                placeholder="Search..." 
                className="bg-transparent border-none w-full ml-3 text-text-dark placeholder:text-text-grey focus:outline-none"
            />
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-4 border-l border-border-light">
             <div className="w-10 h-10 rounded-full bg-gray-200 flex-shrink-0" />
             <div className="hidden sm:block">
                <div className="text-sm font-medium text-text-dark">Manish Kumar</div>
                <div className="text-xs text-text-grey">Executive</div>
             </div>
        </div>
    </div>
  </header>
);

export default function ManageOpportunitiesPage() {
  const [activeNav, setActiveNav] = useState('Manage Opportunities');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const router = useRouter();

  const handleNavClick = (navTitle: string) => {
    setActiveNav(navTitle);
    
    // Route to respective pages
    const routes: { [key: string]: string } = {
      'Dashboard': '/Dashboard',
      'Email Campaigns': '/Email Campaigns',
      'Smart Views': '/smart-views',
      'Manage Patients': '/Manage Patients',
      'Manage Opportunities': '/Manage Opportunities',
      'Manage Activities': '/Manage Activities',
      'Manage Tasks': '/Manage Tasks',
      'Manage Lists': '/Manage Lists',
    };
    
    if (routes[navTitle]) {
      router.push(routes[navTitle]);
    }
  };

  return (
    <div className="flex h-screen bg-bg-light font-sans overflow-hidden">
      <LeftSidebar 
        activeNav={activeNav} 
        onNavClick={handleNavClick} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
            <div className="max-w-[1600px] mx-auto">
              <div className="bg-white min-h-screen flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-800 mb-4">Coming Soon</h1>
                  <p className="text-gray-600">This page is under development</p>
                </div>
              </div>
            </div>
        </main>
      </div>
    </div>
  );
}