'use client';

import React from 'react';

// --- Types ---
type NavItem = {
  title: string;
  category: string;
  icon: React.ComponentType<{ isActive?: boolean }>;
};

// --- Icons ---
const DashboardIcon = ({ isActive }: { isActive?: boolean }) => (
  <img
    src="/dashboard.svg"
    alt="Dashboard"
    className={`w-5 h-5 ${isActive ? 'brightness-0 invert' : ''}`}
  />
);

const EmailIcon = ({ isActive }: { isActive?: boolean }) => (
  <img
    src="/email-campaigns.svg"
    alt="Email Campaigns"
    className={`w-5 h-5 ${isActive ? 'brightness-0 invert' : ''}`}
  />
);

const EyeIcon = ({ isActive }: { isActive?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className={isActive ? "text-white" : "text-gray-600"}>
    <path d="M2.5 10C2.5 10 5 5 10 5C15 5 17.5 10 17.5 10C17.5 10 15 15 10 15C5 15 2.5 10 2.5 10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const UsersIcon = ({ isActive }: { isActive?: boolean }) => (
  <img
    src="/manage-patients.svg"
    alt="Manage Patients"
    className={`w-5 h-5 ${isActive ? 'brightness-0 invert' : ''}`}
  />
);

const BriefcaseIcon = ({ isActive }: { isActive?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className={isActive ? "text-white" : "text-gray-600"}>
    <path d="M7 5V3C7 2.44772 7.44772 2 8 2H12C12.5523 2 13 2.44772 13 3V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M3 8C3 6.89543 3.89543 6 5 6H15C16.1046 6 17 6.89543 17 8V15C17 16.1046 16.1046 17 15 17H5C3.89543 17 3 16.1046 3 15V8Z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 10H17" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const ActivityIcon = ({ isActive }: { isActive?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className={isActive ? "text-white" : "text-gray-600"}>
    <path d="M3 10H6L8 6L12 14L14 10H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChecklistIcon = ({ isActive }: { isActive?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className={isActive ? "text-white" : "text-gray-600"}>
    <path d="M6 10L8.5 12.5L14 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 5C3 4.44772 3.44772 4 4 4H16C16.5523 4 17 4.44772 17 5V15C17 15.5523 16.5523 16 16 16H4C3.44772 16 3 15.5523 3 15V5Z" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const ListIcon = ({ isActive }: { isActive?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className={isActive ? "text-white" : "text-gray-600"}>
    <path d="M4 6H16M4 10H16M4 14H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current">
    <path d="M12.5 15L7.5 10L12.5 5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// --- Mock Data ---
const NAV_ITEMS: NavItem[] = [
  { title: 'Dashboard', category: 'Dashboard', icon: DashboardIcon },
  { title: 'Email Campaigns', category: 'Marketing', icon: EmailIcon },
  { title: 'Smart Views', category: 'Patients', icon: EyeIcon },
  { title: 'Manage Patients', category: 'Patients', icon: UsersIcon },
  { title: 'Manage Opportunities', category: 'Patients', icon: BriefcaseIcon },
  { title: 'Manage Activities', category: 'Patients', icon: ActivityIcon },
  { title: 'Manage Tasks', category: 'Patients', icon: ChecklistIcon },
  { title: 'Manage Lists', category: 'Patients', icon: ListIcon },
];

// --- Components ---
const NavItemComponent = ({ title, icon: Icon, isActive, onClick, isCollapsed }: {
  title: string;
  icon: React.ComponentType<{ isActive?: boolean }>;
  isActive: boolean;
  onClick: () => void;
  isCollapsed?: boolean;
}) => (
  <button
    onClick={onClick}
    className={`
      w-full h-11 rounded-lg flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-3.5'} mb-0.5 cursor-pointer transition-all duration-200 text-left group relative
      ${isActive
        ? 'bg-primary-blue text-white shadow-sm'
        : 'text-gray-700 hover:bg-blue-50 hover:text-primary-blue'
      }
    `}
    title={isCollapsed ? title : undefined}
  >
    <div className={`${isCollapsed ? '' : 'mr-3'} flex-shrink-0`}>
      <Icon isActive={isActive} />
    </div>
    {!isCollapsed && <span className={`text-[15px] ${isActive ? 'font-medium' : 'font-normal'}`}>{title}</span>}

    {/* Tooltip for collapsed state */}
    {isCollapsed && (
      <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
        {title}
      </div>
    )}
  </button>
);

interface LeftSidebarProps {
  activeNav: string;
  onNavClick: (title: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function LeftSidebar({ activeNav, onNavClick, isOpen, onClose }: LeftSidebarProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(false);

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
        ${isCollapsed ? 'w-[80px]' : 'w-[220px]'} bg-white border-r border-gray-200 flex flex-col flex-shrink-0
        transition-all duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Header with Logo */}
        <div className="h-[72px] border-b border-gray-200 flex items-center px-5 justify-between">
          <div className={`flex items-center gap-2 ${isCollapsed ? 'justify-center w-full' : ''}`}>
            {/* Logo */}
            <img
              src="/logo.svg"
              alt="Logo"
              className={`${isCollapsed ? 'w-10 h-10' : 'h-10'} object-contain`}
            />
          </div>

          {/* Desktop collapse button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-1.5 hover:bg-gray-100 rounded-md transition-colors"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-gray-600">
                <path d="M7.5 15L12.5 10L7.5 5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-gray-600">
                <path d="M12.5 15L7.5 10L12.5 5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>

          {/* Mobile close button */}
          <button onClick={onClose} className="lg:hidden p-1.5 hover:bg-gray-100 rounded-md">
            <ChevronLeftIcon />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto p-3 space-y-5">
          {/* Dashboard Section */}
          <div>
            {!isCollapsed && <div className="text-xs font-medium text-gray-500 mb-2 px-2">Dashboard</div>}
            {NAV_ITEMS.filter(item => item.category === 'Dashboard').map(item => (
              <NavItemComponent
                key={item.title}
                title={item.title}
                icon={item.icon as React.ComponentType<{ isActive?: boolean }>}
                isActive={activeNav === item.title}
                onClick={() => onNavClick(item.title)}
                isCollapsed={isCollapsed}
              />
            ))}
          </div>

          {/* Marketing Section */}
          <div>
            {!isCollapsed && <div className="text-xs font-medium text-gray-500 mb-2 px-2">Marketing</div>}
            {NAV_ITEMS.filter(item => item.category === 'Marketing').map(item => (
              <NavItemComponent
                key={item.title}
                title={item.title}
                icon={item.icon as React.ComponentType<{ isActive?: boolean }>}
                isActive={activeNav === item.title}
                onClick={() => onNavClick(item.title)}
                isCollapsed={isCollapsed}
              />
            ))}
          </div>

          {/* Patients Section */}
          <div>
            {!isCollapsed && <div className="text-xs font-medium text-gray-500 mb-2 px-2">Patients</div>}
            {NAV_ITEMS.filter(item => item.category === 'Patients').map(item => (
              <NavItemComponent
                key={item.title}
                title={item.title}
                icon={item.icon as React.ComponentType<{ isActive?: boolean }>}
                isActive={activeNav === item.title}
                onClick={() => onNavClick(item.title)}
                isCollapsed={isCollapsed}
              />
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}