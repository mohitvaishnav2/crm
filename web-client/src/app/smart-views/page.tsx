'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import LeftSidebar from '../left-sidebar/page';
import Header from '../../components/Header';
import AddPatientModal from '../../components/AddPatientModal';
import { api } from '../../lib/api';
import { useDebounce } from '../../hooks/useDebounce';

// --- Sample Data ---


const WHATSAPP_MESSAGES = [
  { title: 'Whatsapp Message 6 May 2025', count: '89,501', link: 'Details' },
  { title: 'Whatsapp Message -LAB', count: '------', link: '' },
  { title: 'Whatsapp Pharmacy', count: '------', link: '' },
  { title: 'Whatsapp Digital Marketing', count: '------', link: '' },
];

// --- Icons ---
const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-gray-400">
    <path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-gray-600">
    <path d="M15 6.66669C15 5.34067 14.4732 4.06883 13.5355 3.13115C12.5979 2.19347 11.3261 1.66669 10 1.66669C8.67392 1.66669 7.40215 2.19347 6.46447 3.13115C5.52678 4.06883 5 5.34067 5 6.66669C5 12.5 2.5 14.1667 2.5 14.1667H17.5C17.5 14.1667 15 12.5 15 6.66669Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M11.4417 17.5C11.2952 17.7526 11.0849 17.9622 10.8319 18.1079C10.5789 18.2537 10.292 18.3304 10 18.3304C9.70802 18.3304 9.42115 18.2537 9.16814 18.1079C8.91513 17.9622 8.70484 17.7526 8.55835 17.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="stroke-current text-gray-600">
    <path d="M4 6L8 10L12 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const MenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="stroke-current">
    <path d="M3 12H21M3 6H21M3 18H21" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const InfoIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-400">
    <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 11V8M8 5H8.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const DownloadIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-gray-600">
    <path d="M17.5 12.5V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V12.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.83331 8.33331L9.99998 12.5L14.1666 8.33331" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 12.5V2.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-white">
    <path d="M10 4V16M4 10H16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const FilterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="stroke-current text-gray-600">
    <path d="M16.5 2.25H1.5L7.5 9.465V14.25L10.5 15.75V9.465L16.5 2.25Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="stroke-current text-gray-500">
    <path d="M9 11.25C10.2426 11.25 11.25 10.2426 11.25 9C11.25 7.75736 10.2426 6.75 9 6.75C7.75736 6.75 6.75 7.75736 6.75 9C6.75 10.2426 7.75736 11.25 9 11.25Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14.55 11.25C14.4613 11.4462 14.4366 11.6649 14.4793 11.8752C14.522 12.0856 14.6298 12.2763 14.7875 12.4201L14.8275 12.4601C14.9515 12.5839 15.0502 12.7302 15.1181 12.8908C15.186 13.0513 15.2216 13.223 15.2231 13.3967C15.2245 13.5703 15.1916 13.7427 15.1263 13.9043C15.061 14.0659 14.9646 14.2137 14.8425 14.3397C14.7204 14.4657 14.5749 14.5675 14.4144 14.6393C14.254 14.7111 14.0818 14.7516 13.9075 14.7587C13.7332 14.7657 13.5595 14.7391 13.3948 14.6804C13.2301 14.6217 13.0776 14.532 12.945 14.4164L12.905 14.3764C12.7612 14.2187 12.5705 14.1109 12.3601 14.0682C12.1498 14.0256 11.9311 14.0502 11.735 14.139C11.5432 14.2225 11.3815 14.3625 11.2708 14.5412C11.1601 14.7199 11.1057 14.9291 11.115 15.1401V15.2401C11.115 15.5916 10.9755 15.9287 10.7286 16.1755C10.4818 16.4224 10.1447 16.5619 9.79318 16.5619C9.44168 16.5619 9.10459 16.4224 8.85773 16.1755C8.61088 15.9287 8.47138 15.5916 8.47138 15.2401V15.18C8.45676 14.9595 8.38924 14.746 8.27436 14.5581C8.15949 14.3702 8.00065 14.2137 7.81138 14.1014C7.61523 14.0126 7.39655 13.988 7.18619 14.0306C6.97583 14.0733 6.78512 14.1811 6.64138 14.3389L6.60138 14.3789C6.46882 14.5029 6.31253 14.6016 6.14203 14.6695C5.97153 14.7374 5.78978 14.773 5.60613 14.7745C5.42247 14.7759 5.24013 14.743 5.06851 14.6777C4.89689 14.6124 4.73913 14.516 4.60313 14.3939C4.46713 14.2718 4.35536 14.1263 4.27358 13.9658C4.19181 13.8054 4.14134 13.6332 4.12497 13.4588C4.10859 13.2845 4.12664 13.1108 4.17793 12.9461C4.22922 12.7814 4.31267 12.6289 4.42288 12.4964L4.46288 12.4564C4.62062 12.3126 4.72839 12.1219 4.77108 11.9116C4.81377 11.7012 4.78914 11.4825 4.70038 11.2864C4.61691 11.0946 4.47692 10.9329 4.2982 10.8222C4.11948 10.7115 3.91029 10.6571 3.69938 10.6664H3.59938C3.24788 10.6664 2.91079 10.5269 2.66393 10.28C2.41708 10.0332 2.27758 9.69609 2.27758 9.34459C2.27758 8.99309 2.41708 8.656 2.66393 8.40915C2.91079 8.16229 3.24788 8.02279 3.59938 8.02279H3.65938C3.87986 8.00817 4.09329 7.94065 4.28121 7.82578C4.46913 7.7109 4.62564 7.55206 4.73788 7.36279C4.82664 7.16664 4.85127 6.94797 4.80858 6.73761C4.76589 6.52725 4.65812 6.33654 4.50038 6.19279L4.46038 6.15279C4.33642 6.02024 4.23778 5.86395 4.1699 5.69345C4.10203 5.52295 4.06634 5.3412 4.06488 5.15754C4.06343 4.97388 4.09624 4.79155 4.16155 4.61992C4.22686 4.4483 4.32332 4.29055 4.4454 4.15455C4.56747 4.01855 4.71302 3.90677 4.87341 3.825C5.03379 3.74323 5.20601 3.69275 5.38035 3.67638C5.55469 3.66001 5.73045 3.67805 5.89513 3.72934C6.0598 3.78063 6.21229 3.86409 6.34488 3.97429L6.38488 4.01429C6.52863 4.17204 6.71934 4.2798 6.9297 4.32249C7.14006 4.36518 7.35873 4.34055 7.55488 4.25179H7.59938C7.79116 4.16833 7.95286 4.02833 8.06356 3.84961C8.17427 3.67089 8.22869 3.4617 8.21938 3.25079V3.15079C8.21938 2.79929 8.35888 2.4622 8.60573 2.21535C8.85258 1.9685 9.18968 1.829 9.54118 1.829C9.89268 1.829 10.2298 1.9685 10.4766 2.21535C10.7235 2.4622 10.863 2.79929 10.863 3.15079V3.21079C10.8537 3.4217 10.9081 3.63089 11.0188 3.80961C11.1295 3.98833 11.2912 4.12833 11.483 4.21179C11.6791 4.30055 11.8978 4.32518 12.1082 4.28249C12.3185 4.2398 12.5092 4.13204 12.653 3.97429L12.693 3.93429C12.8255 3.81033 12.9818 3.71169 13.1523 3.64382C13.3228 3.57594 13.5046 3.54025 13.6882 3.5388C13.8719 3.53734 14.0542 3.57016 14.2259 3.63547C14.3975 3.70078 14.5552 3.79723 14.6912 3.91931C14.8272 4.04139 14.939 4.18693 15.0208 4.34732C15.1025 4.5077 15.153 4.67992 15.1694 4.85426C15.1858 5.0286 15.1677 5.20437 15.1164 5.36904C15.0652 5.53371 14.9817 5.6862 14.8715 5.81879L14.8315 5.85879C14.6737 6.00254 14.566 6.19325 14.5233 6.40361C14.4806 6.61397 14.5052 6.83264 14.594 7.02879V7.07329C14.6775 7.26507 14.8174 7.42677 14.9962 7.53748C15.1749 7.64818 15.3841 7.7026 15.595 7.69329H15.695C16.0465 7.69329 16.3836 7.83279 16.6304 8.07965C16.8773 8.3265 17.0168 8.66359 17.0168 9.01509C17.0168 9.36659 16.8773 9.70368 16.6304 9.95053C16.3836 10.1974 16.0465 10.3369 15.695 10.3369H15.635C15.4241 10.3262 15.2149 10.3806 15.0362 10.4913C14.8575 10.602 14.7175 10.7637 14.634 10.9555V10.9555Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-gray-600">
    <path d="M12.5 15L7.5 10L12.5 5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-gray-600">
    <path d="M7.5 15L12.5 10L7.5 5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="stroke-current text-gray-500">
    <path d="M13.3334 14V12.6667C13.3334 11.9594 13.0524 11.2811 12.5523 10.781C12.0522 10.281 11.3739 10 10.6667 10H5.33341C4.62617 10 3.94789 10.281 3.4478 10.781C2.94771 11.2811 2.66675 11.9594 2.66675 12.6667V14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7.99992 7.33333C9.47268 7.33333 10.6666 6.13943 10.6666 4.66667C10.6666 3.19391 9.47268 2 7.99992 2C6.52716 2 5.33325 3.19391 5.33325 4.66667C5.33325 6.13943 6.52716 7.33333 7.99992 7.33333Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// --- Components ---
const WhatsAppCarousel = ({ activeTab, onTabChange }: { activeTab: number; onTabChange: (index: number) => void }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  return (
    <div className="relative bg-gray-50 border border-gray-200 rounded-lg px-12 py-4">
      <button
        onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
        disabled={currentIndex === 0}
        className="absolute left-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeftIcon />
      </button>

      <div className="flex gap-4 overflow-hidden">
        {WHATSAPP_MESSAGES.map((msg, idx) => (
          <button
            key={idx}
            onClick={() => onTabChange(idx)}
            className={`flex-1 min-w-[200px] text-left p-3 pb-2 rounded-t-lg transition-all relative ${activeTab === idx ? 'bg-white' : 'hover:bg-gray-100'
              }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <UserIcon />
              <span className={`text-xs ${activeTab === idx ? 'text-blue-700 font-medium' : 'text-gray-600'}`}>
                {msg.title}
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-semibold ${activeTab === idx ? 'text-blue-600' : 'text-gray-700'}`}>
                {msg.count}
              </span>
              {msg.link && <a href="#" className="text-xs text-blue-600 hover:underline" onClick={(e) => e.stopPropagation()}>{msg.link}</a>}
            </div>
            {/* Bottom border for active tab */}
            {activeTab === idx && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
        ))}
      </div>

      <button
        onClick={() => setCurrentIndex(Math.min(WHATSAPP_MESSAGES.length - 1, currentIndex + 1))}
        disabled={currentIndex === WHATSAPP_MESSAGES.length - 1}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRightIcon />
      </button>
    </div>
  );
};

// --- Icons ---
// ... (icons remain same, so I will target imports and component body)

// ...

export default function SmartViewsPage() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState('Smart Views');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [activeTab, setActiveTab] = useState(0); // Track active WhatsApp tab
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 400); // 400ms delay
  
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchLeads = async (query?: string) => {
      setIsLoading(true);
      try {
          let data;
          if (query && query.trim()) {
            data = await api.leads.search(query);
          } else {
            data = await api.leads.getAll();
          }
          setLeads(data);
          setLastUpdated(new Date());
      } catch (error) {
          console.error('Failed to fetch leads:', error);
      } finally {
          setIsLoading(false);
      }
  };

  React.useEffect(() => {
      fetchLeads(debouncedSearchQuery);
  }, [debouncedSearchQuery]);

  const handleNavClick = (navTitle: string) => {
    setActiveNav(navTitle);

    // Route to respective pages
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

  const toggleRowSelection = (id: number) => {
    setSelectedRows(prev =>
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  // Filter table data based on search query
  // Since we are doing server-side search, we just use leads directly
  // We can add client-side filters here if needed later (e.g. status filter)
  const filteredData = leads;

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    fetchLeads(query);
  };

  // Format date helper
  const formatDate = (dateString: string) => {
      if (!dateString) return '';
      try {
          return new Date(dateString).toLocaleString();
      } catch (e) {
          return dateString;
      }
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

        <main className="flex-1 overflow-y-auto px-6 py-5">
          <div className="max-w-[1600px]">
            {/* Page Title */}
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-1.5">
                <h2 className="text-2xl font-semibold text-gray-900">Smart Views</h2>
                <InfoIcon />
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="text-gray-600">Last Updated: {lastUpdated.toLocaleTimeString()} |</span>
                <button 
                    onClick={() => fetchLeads(searchQuery)}
                    className="text-blue-600 hover:underline font-medium"
                >
                    Refresh
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 mb-4">
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                <DownloadIcon />
                Import Patients
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <PlusIcon />
              </button>
            </div>

            {/* WhatsApp Messages Carousel */}
            <div className="mb-5">
              <WhatsAppCarousel activeTab={activeTab} onTabChange={setActiveTab} />
            </div>

            {/* Filters */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Search Activities */}
                <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg min-w-[180px]">
                  <FilterIcon />
                  <input
                    type="text"
                    placeholder="Search Activities"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent border-none text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none w-full"
                  />
                  <SearchIcon />
                </div>

                {/* Dropdowns */}
                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500">
                  <option>Any Stage</option>
                </select>

                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500">
                  <option>Any Status</option>
                </select>

                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500">
                  <option>Any Owner</option>
                </select>

                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500">
                  <option>Activity Date</option>
                </select>

                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500">
                  <option>All Time</option>
                </select>

                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500">
                  <option>Actions</option>
                </select>
              </div>
            </div>

            {/* Data Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="w-12 px-4 py-3"></th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">PATIENT NAME</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">NOTES</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ACTIVITY DATE</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">OWNER</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">STATUS</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {isLoading ? (
                       <tr>
                          <td colSpan={7} className="px-4 py-12 text-center text-gray-500">Loading...</td>
                       </tr>
                    ) : activeTab === 0 ? (
                      filteredData.length > 0 ? (
                        // Show filtered data for first tab
                        filteredData.slice(0, rowsPerPage).map((row) => (
                          <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <input
                                type="checkbox"
                                checked={selectedRows.includes(row.id)}
                                onChange={() => toggleRowSelection(row.id)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                                {row.name || (row.firstName && row.lastName ? `${row.firstName} ${row.lastName}` : (row.firstName || row.lastName || 'Unknown'))}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600 max-w-md truncate">{row.notes || '-'}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{formatDate(row.createdAt || row.activityDate)}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{row.owner || '-'}</td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-green-50 text-green-700">
                                {row.status || row.leadStage || 'Received'}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                                <SettingsIcon />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        // No results found state
                        <tr>
                          <td colSpan={7} className="px-4 py-12 text-center">
                            <div className="flex flex-col items-center justify-center">
                              <div className="text-gray-400 mb-2">
                                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mx-auto">
                                  <path d="M21 36C29.2843 36 36 29.2843 36 21C36 12.7157 29.2843 6 21 6C12.7157 6 6 12.7157 6 21C6 29.2843 12.7157 36 21 36Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                  <path d="M42 42L32 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              </div>
                              <p className="text-gray-500 font-medium">No results found for "{searchQuery}"</p>
                              <p className="text-gray-400 text-sm mt-1">Try adjusting your search terms</p>
                            </div>
                          </td>
                        </tr>
                      )
                    ) : (
                      // Empty state for other tabs
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center">
                          <div className="flex flex-col items-center justify-center">
                            <div className="text-gray-400 mb-2">
                              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mx-auto">
                                <path d="M40 16L24 28L8 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M8 16V32C8 33.1046 8.89543 34 10 34H38C39.1046 34 40 33.1046 40 32V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M38 16L24 8L10 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </div>
                            <p className="text-gray-500 font-medium">No data available</p>
                            <p className="text-gray-400 text-sm mt-1">Data for {WHATSAPP_MESSAGES[activeTab].title} will appear here</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Rows Per Page:</span>
                  <select
                    value={rowsPerPage}
                    onChange={(e) => setRowsPerPage(Number(e.target.value))}
                    className="px-2 py-1 border border-gray-200 rounded text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value={8}>8</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">1-{Math.min(rowsPerPage, filteredData.length)} of {filteredData.length}</span>
                  <div className="flex items-center gap-1">
                    <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                      <ChevronLeftIcon />
                    </button>
                    <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                      <ChevronRightIcon />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Add New Patient Modal */}
        <AddPatientModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchLeads}
        />
      </div>
    </div>
  );
}
