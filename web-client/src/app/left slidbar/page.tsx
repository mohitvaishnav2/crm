'use client';

import React from 'react';

// --- Types ---
type NavItem = {
  title: string;
  category: string;
};

// --- Mock Data ---
const NAV_ITEMS: NavItem[] = [
  { title: 'Dashboard', category: 'Dashboard' },
  { title: 'Email Campaigns', category: 'Marketing' },
  { title: 'Smart Views', category: 'Patients' },
  { title: 'Manage Patients', category: 'Patients' },
  { title: 'Manage Opportunities', category: 'Patients' },
  { title: 'Manage Activities', category: 'Patients' },
  { title: 'Manage Tasks', category: 'Patients' },
  { title: 'Manage Lists', category: 'Patients' },
];

// --- Icons ---
const ChevronDownIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current">
    <path d="M5 7.5L10 12.5L15 7.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// --- Components ---
const NavItemComponent = ({ title, isActive, onClick }: { title: string, isActive: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`
      w-full h-12 rounded-lg flex items-center px-4 mb-1 cursor-pointer transition-colors duration-200 text-left
      ${isActive 
        ? 'bg-primary-blue text-white shadow-md shadow-blue-500/20' 
        : 'text-text-light hover:bg-light-blue hover:text-primary-blue'
      }
    `}
  >
    <div className={`w-6 h-6 mr-4 rounded ${isActive ? 'bg-white/30' : 'bg-gray-300'}`} />
    <span className="text-base font-medium">{title}</span>
  </button>
);

interface LeftSidebarProps {
  activeNav: string;
  onNavClick: (title: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function LeftSidebar({ activeNav, onNavClick, isOpen, onClose }: LeftSidebarProps) {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar Content */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-[280px] lg:w-[320px] bg-bg-white border-r border-border-grey flex flex-col flex-shrink-0
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Header */}
        <div className="h-[80px] border-b border-border-grey flex items-center px-6 justify-between">
          <div className="w-16 h-10 bg-gray-200 rounded animate-pulse" />
          <button onClick={onClose} className="lg:hidden p-2 hover:bg-bg-light rounded-full">
            <ChevronDownIcon />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Dashboard Section */}
            <div>
                <div className="text-sm font-medium text-text-grey mb-2 px-2">Dashboard</div>
                <NavItemComponent 
                    title="Dashboard" 
                    isActive={activeNav === 'Dashboard'} 
                    onClick={() => onNavClick('Dashboard')} 
                />
            </div>

            <div className="h-px bg-border-light" />

            {/* Marketing Section */}
            <div>
                <div className="text-sm font-medium text-text-grey mb-2 px-2">Marketing</div>
                 <NavItemComponent 
                    title="Email Campaigns" 
                    isActive={activeNav === 'Email Campaigns'} 
                    onClick={() => onNavClick('Email Campaigns')} 
                />
            </div>

            <div className="h-px bg-border-light" />

            {/* Patients Section */}
            <div>
                <div className="text-sm font-medium text-text-grey mb-2 px-2">Patients</div>
                {NAV_ITEMS.filter(item => item.category === 'Patients').map(item => (
                    <NavItemComponent 
                        key={item.title}
                        title={item.title} 
                        isActive={activeNav === item.title} 
                        onClick={() => onNavClick(item.title)} 
                    />
                ))}
            </div>
        </div>
      </aside>
    </>
  );
}