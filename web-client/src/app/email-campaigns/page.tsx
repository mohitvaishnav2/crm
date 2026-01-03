'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import LeftSidebar from '../left-sidebar/page';
import Header from '../../components/Header';
import AddPatientModal from '../../components/AddPatientModal';

// --- Icons ---
const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-gray-400">
    <path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const InfoIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-400">
    <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 11V8M8 5H8.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const FilterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="stroke-current text-gray-600">
    <path d="M3 3H15L10 9V14L8 15V9L3 3Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="stroke-current text-gray-600">
    <path d="M4 6L8 10L12 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TagIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="stroke-current text-gray-600">
    <path d="M15.75 9.75L9 16.5L2.25 9.75V2.25H9.75L15.75 9.75Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.625 5.625H5.63125" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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

export default function EmailCampaignsPage() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState('Email Campaigns');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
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

        <main className="flex-1 overflow-y-auto px-6 py-5">
          <div className="max-w-[1600px]">
            {/* Page Title */}
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-1.5">
                <h2 className="text-2xl font-semibold text-gray-900">Email Campaigns</h2>
                <InfoIcon />
              </div>
            </div>

            {/* Search and Actions */}
            <div className="flex items-center gap-3 mb-4">
              {/* Search Campaigns */}
              <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg flex-1 max-w-md bg-white">
                <input
                  type="text"
                  placeholder="Search Campaigns"
                  className="bg-transparent border-none text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none w-full"
                />
                <SearchIcon />
              </div>

              <div className="flex-1"></div>

              {/* Tags Button */}
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium bg-white">
                <TagIcon />
                Tags
              </button>

              {/* Actions Dropdown */}
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium bg-white">
                Actions
                <ChevronDownIcon />
              </button>
            </div>

            {/* Filters */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Filter by Tag */}
                <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg min-w-[180px]">
                  <FilterIcon />
                  <input
                    type="text"
                    placeholder="Filter by Tag..."
                    className="bg-transparent border-none text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none w-full"
                  />
                  <SearchIcon />
                </div>

                {/* Type */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Type:</span>
                  <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                    <option>All</option>
                    <option>Regular</option>
                    <option>Automated</option>
                  </select>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Status:</span>
                  <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                    <option>All</option>
                    <option>Draft</option>
                    <option>Scheduled</option>
                    <option>Sent</option>
                  </select>
                </div>

                {/* Category */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Category:</span>
                  <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                    <option>Any</option>
                    <option>Promotional</option>
                    <option>Newsletter</option>
                    <option>Transactional</option>
                  </select>
                </div>

                {/* Created By */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Created By:</span>
                  <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                    <option>Any</option>
                    <option>Me</option>
                    <option>Others</option>
                  </select>
                </div>

                {/* Data Range */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Data Range:</span>
                  <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                    <option>Created On</option>
                    <option>Modified On</option>
                    <option>Scheduled Date</option>
                  </select>
                </div>

                {/* All Time */}
                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                  <option>All Time</option>
                  <option>Today</option>
                  <option>This Week</option>
                  <option>This Month</option>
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
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">NAME</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">STATUS</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">SCHEDULED DATE</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">LAST ACTIVITY</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">EMAIL CATEGORY</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">RECIPIENTS</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">DELIVERY REPORT</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">CREATED BY</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">MODIFIED BY</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    <tr>
                      <td colSpan={11} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="text-gray-400 mb-2">
                            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mx-auto">
                              <path d="M40 16L24 28L8 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M8 16V32C8 33.1046 8.89543 34 10 34H38C39.1046 34 40 33.1046 40 32V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M38 16L24 8L10 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                          <p className="text-gray-500 font-medium">No Records To Display!</p>
                          <p className="text-gray-400 text-sm mt-1">Create your first email campaign to get started</p>
                        </div>
                      </td>
                    </tr>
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
                    className="px-2 py-1 border border-gray-200 rounded text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">0-0 of 0</span>
                  <div className="flex items-center gap-1">
                    <button className="p-1.5 hover:bg-gray-100 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed" disabled>
                      <ChevronLeftIcon />
                    </button>
                    <button className="p-1.5 hover:bg-gray-100 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed" disabled>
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
        />
      </div>
    </div>
  );
}