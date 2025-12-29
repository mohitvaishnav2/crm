'use client';

import React, { useState } from 'react';

// --- Types ---
type NavItem = {
  title: string;
  category: string;
};

type CampaignTab = {
  title: string;
  stats: string;
  details?: boolean;
};

type TableRow = {
  id: number;
  name: string;
  notes: string;
  date: string;
  owner: string;
  status: string;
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

const CAMPAIGN_TABS: CampaignTab[] = [
  { title: 'Whatsapp Message 6 May 2025', stats: '89,501', details: true },
  { title: 'Whatsapp Message-LAB', stats: '......' },
  { title: 'Whatsapp Pharmacy', stats: '......' },
  { title: 'Whatsapp Digital Marketing', stats: '......' },
  { title: 'Email Campaigns', stats: '......' },
];

const TABLE_DATA: TableRow[] = [
  { id: 1, name: "Nilay Dutta", notes: "Received Image", date: "12/22/2025 09:27 PM", owner: "Nilay Dutta", status: "Received" },
  { id: 2, name: "ERADSSS ASSASSIN'S CREED", notes: "ERADSSS ASSASSIN'S CREED ERADSSS ASSASSIN'S CREED", date: "12/22/2025 09:27 PM", owner: "Nilay Dutta", status: "Received" },
  { id: 3, name: "Nilay Dutta", notes: "Received Image", date: "12/22/2025 09:26 PM", owner: "Nilay Dutta", status: "Received" },
  { id: 4, name: "Nitish Ydv", notes: "Others", date: "12/22/2025 09:15 PM", owner: "Nitish Ydv", status: "Received" },
  { id: 5, name: "Ravati Devi", notes: "Me CRPF se hu hamare CAPF AYUSHMAN CARD h hamko acid reflux ki.......", date: "12/22/2025 09:14 PM", owner: "Ravati Devi", status: "Received" },
  { id: 6, name: "Nitish Ydv", notes: "Hlo", date: "12/22/2025 09:14 PM", owner: "Nitish Ydv", status: "Received" },
];

// --- Icons ---
const ChevronDownIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current">
    <path d="M5 7.5L10 12.5L15 7.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-text-light">
    <path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const FilterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current">
    <path d="M2.5 5.83333H17.5M5 10H15M8.33333 14.1667H11.6667" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const MenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="stroke-current">
    <path d="M3 12H21M3 6H21M3 18H21" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// --- Components ---

const Sidebar = ({ activeNav, onNavClick, isOpen, onClose }: { activeNav: string, onNavClick: (t: string) => void, isOpen: boolean, onClose: () => void }) => {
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
            <ChevronDownIcon /> {/* Reusing chevron for close but rotated if needed, or just standard X */}
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Dashboard Section */}
            <div>
                <div className="text-sm font-medium text-text-grey mb-2 px-2">Dashboard</div>
                <NavItem 
                    title="Dashboard" 
                    isActive={activeNav === 'Dashboard'} 
                    onClick={() => onNavClick('Dashboard')} 
                />
            </div>

            <div className="h-px bg-border-light" />

            {/* Marketing Section */}
            <div>
                <div className="text-sm font-medium text-text-grey mb-2 px-2">Marketing</div>
                 <NavItem 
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
                    <NavItem 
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
};

const NavItem = ({ title, isActive, onClick }: { title: string, isActive: boolean, onClick: () => void }) => (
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

export default function SmartViewsPage() {
  const [activeNav, setActiveNav] = useState('Smart Views');
  const [activeCampaign, setActiveCampaign] = useState('Whatsapp Message 6 May 2025');
  const [checkedRows, setCheckedRows] = useState<number[]>([1, 3]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleRow = (id: number) => {
    setCheckedRows(prev => 
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
      if (checkedRows.length === TABLE_DATA.length) {
          setCheckedRows([]);
      } else {
          setCheckedRows(TABLE_DATA.map(r => r.id));
      }
  }

  return (
    <div className="flex h-screen bg-bg-light font-sans overflow-hidden">
      <Sidebar 
        activeNav={activeNav} 
        onNavClick={(nav) => { setActiveNav(nav); setIsSidebarOpen(false); }} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
            <div className="max-w-[1600px] mx-auto space-y-6">
                {/* Page Title & Actions */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <h2 className="text-3xl lg:text-4xl font-semibold text-text-dark">Smart Views</h2>
                        <button className="w-6 h-6 rounded-full bg-gray-300 text-white flex items-center justify-center text-sm font-bold" aria-label="Help">?</button>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <button className="px-5 py-2.5 bg-white border border-border-grey text-text-light rounded-lg shadow-sm hover:bg-gray-50 transition-colors font-medium">
                            Import Patients
                        </button>
                         <button className="px-5 py-2.5 bg-primary-blue text-white rounded-lg shadow-sm shadow-blue-500/30 hover:bg-primary-dark transition-colors font-medium">
                            Add New List
                        </button>
                    </div>
                </div>

                {/* Status Bar */}
                <div className="flex items-center gap-2 text-sm text-text-grey">
                    <div className="w-2.5 h-2.5 rounded-full bg-success-green" />
                    <span>Last Updated: Less than a minute ago</span>
                    <button className="text-primary-blue hover:underline">Refresh</button>
                </div>

                {/* Campaign Tabs */}
                <div className="bg-bg-white border border-border-grey rounded-xl shadow-sm overflow-x-auto">
                    <div className="flex min-w-max">
                        {CAMPAIGN_TABS.map((tab) => (
                            <button 
                                key={tab.title}
                                onClick={() => setActiveCampaign(tab.title)}
                                className={`
                                    flex-1 min-w-[200px] p-6 text-center border-b-2 border-r border-r-border-light last:border-r-0 hover:bg-light-blue transition-colors relative group
                                    ${activeCampaign === tab.title 
                                        ? 'border-b-primary-blue bg-light-blue/50' 
                                        : 'border-b-transparent'
                                    }
                                `}
                            >
                                <div className={`font-medium mb-1 ${activeCampaign === tab.title ? 'text-primary-blue' : 'text-text-light'}`}>
                                    {tab.title}
                                </div>
                                <div className="flex items-center justify-center gap-2">
                                    <span className={`text-xl font-semibold ${activeCampaign === tab.title ? 'text-primary-dark' : 'text-text-grey'}`}>
                                        {tab.stats}
                                    </span>
                                    {tab.details && <span className="text-sm text-primary-blue underline">Details</span>}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-bg-white border border-border-grey rounded-xl shadow-sm p-4 flex flex-wrap gap-3">
                     <button className="w-10 h-10 border border-border-grey rounded-lg flex items-center justify-center text-text-light hover:bg-bg-light transition-colors">
                        <FilterIcon />
                     </button>
                     {['Search Activities', 'Any Stage', 'Any Status', 'Any Owner', 'Activity Date', 'All Time'].map((filter) => (
                         <div key={filter} className="relative group">
                            <select 
                                className="h-10 pl-4 pr-10 border border-border-grey rounded-lg bg-transparent text-text-dark text-sm hover:border-primary-blue focus:border-primary-blue focus:ring-2 focus:ring-primary-blue/20 appearance-none cursor-pointer outline-none transition-all"
                            >
                                <option>{filter}</option>
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-grey">
                                <ChevronDownIcon />
                            </div>
                         </div>
                     ))}
                </div>

                {/* Data Table */}
                <div className="bg-bg-white border border-border-grey rounded-xl shadow-sm overflow-hidden flex flex-col">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px] text-left border-collapse">
                            <thead>
                                <tr className="bg-bg-light border-b border-border-grey text-xs uppercase font-semibold text-text-light tracking-wider">
                                    <th className="p-4 w-16 text-center">
                                        <input 
                                            type="checkbox" 
                                            className="w-5 h-5 rounded border-gray-300 text-primary-blue focus:ring-primary-blue"
                                            checked={checkedRows.length === TABLE_DATA.length}
                                            onChange={toggleAll}
                                        />
                                    </th>
                                    <th className="p-4">Patient Name</th>
                                    <th className="p-4 w-1/3">Notes</th>
                                    <th className="p-4">Activity Date</th>
                                    <th className="p-4">Owner</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border-light">
                                {TABLE_DATA.map((row) => (
                                    <tr 
                                        key={row.id} 
                                        className={`
                                            group transition-colors hover:bg-blue-50/50 
                                            ${checkedRows.includes(row.id) ? 'bg-blue-50' : 'bg-white'}
                                        `}
                                    >
                                        <td className="p-4 text-center">
                                             <input 
                                                type="checkbox" 
                                                className="w-5 h-5 rounded border-gray-300 text-primary-blue focus:ring-primary-blue cursor-pointer"
                                                checked={checkedRows.includes(row.id)}
                                                onChange={() => toggleRow(row.id)}
                                            />
                                        </td>
                                        <td className="p-4 font-medium text-text-dark">{row.name}</td>
                                        <td className="p-4 text-text-light truncate max-w-xs" title={row.notes}>{row.notes}</td>
                                        <td className="p-4 text-text-light">{row.date}</td>
                                        <td className="p-4 text-text-light">{row.owner}</td>
                                        <td className="p-4 text-success-green font-medium">{row.status}</td>
                                        <td className="p-4 text-center">
                                            <button className="text-text-grey hover:text-text-dark p-2 rounded hover:bg-gray-100">
                                                <span className="sr-only">Menu</span>
                                                •••
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Pagination */}
                    <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-t border-border-grey gap-4">
                        <div className="flex items-center gap-2 text-sm text-text-light">
                            <span>Rows per page:</span>
                            <select className="border border-border-grey rounded p-1 text-text-dark focus:outline-none focus:border-primary-blue">
                                <option>10</option>
                                <option>25</option>
                                <option>50</option>
                            </select>
                        </div>
                        <span className="text-sm text-text-light">1-10 of 60</span>
                        <div className="flex gap-2">
                            <button className="px-3 py-1 border border-border-grey rounded hover:bg-bg-light disabled:opacity-50" disabled>Previous</button>
                            <button className="px-3 py-1 border border-border-grey rounded hover:bg-bg-light">Next</button>
                        </div>
                    </div>
                </div>
            </div>
        </main>
      </div>
    </div>
  );
}
