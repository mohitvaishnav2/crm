'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import LeftSidebar from '../left-sidebar/page';
import Header from '../../components/Header';
import AddPatientModal from '../../components/AddPatientModal';
import Dropdown from '../../components/Dropdown';

// --- Sample Data ---
const SAMPLE_TASKS = [
  {
    id: 1,
    taskId: 'T5758946',
    subject: 'COMPLETED:RMO CONSULTATION',
    subjectTag: 'Dataism',
    tagColor: 'blue',
    status: 'Overdue',
    dueDate: '12/22/2025 08:27 PM',
    reminder: 'None',
    createdBy: 'Manish Kumar',
    taskOwner: 'Manish Kumar'
  },
  {
    id: 2,
    taskId: 'T5758249',
    subject: 'FOLLOW UP:[INBOUND_CONSULTATION]',
    subjectTag: 'Fat Choom',
    tagColor: 'green',
    status: 'Overdue',
    dueDate: '12/22/2025 08:27 PM',
    reminder: 'None',
    createdBy: 'Manish Kumar',
    taskOwner: 'Manish Kumar'
  },
];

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

const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-white">
    <path d="M10 4V16M4 10H16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="stroke-current text-gray-600">
    <path d="M4 6L8 10L12 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="stroke-current text-gray-400">
    <rect x="2" y="3" width="12" height="11" rx="2" strokeWidth="1.5" />
    <path d="M11 1V5M5 1V5M2 7H14" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const GridIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="stroke-current text-gray-600">
    <rect x="2" y="2" width="6" height="6" rx="1" strokeWidth="1.5" />
    <rect x="10" y="2" width="6" height="6" rx="1" strokeWidth="1.5" />
    <rect x="2" y="10" width="6" height="6" rx="1" strokeWidth="1.5" />
    <rect x="10" y="10" width="6" height="6" rx="1" strokeWidth="1.5" />
  </svg>
);

const ListIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="stroke-current text-blue-600">
    <path d="M6 4.5H15M6 9H15M6 13.5H15M3 4.5H3.0075M3 9H3.0075M3 13.5H3.0075" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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

export default function ManageTasksPage() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState('Manage Tasks');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState('Actions');
  const [statusFilter, setStatusFilter] = useState('Pending and Overdue');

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

  const toggleRowSelection = (id: number) => {
    setSelectedRows(prev =>
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  // Filter table data based on search query
  const filteredTasks = SAMPLE_TASKS.filter(task => {
    if (!searchQuery.trim()) return true;

    const query = searchQuery.toLowerCase();
    return (
      task.taskId.toLowerCase().includes(query) ||
      task.subject.toLowerCase().includes(query) ||
      task.subjectTag.toLowerCase().includes(query) ||
      task.status.toLowerCase().includes(query) ||
      task.dueDate.toLowerCase().includes(query) ||
      task.createdBy.toLowerCase().includes(query) ||
      task.taskOwner.toLowerCase().includes(query)
    );
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  // Action handlers
  const handleMassUpdate = () => {
    setSelectedAction('Mass Update');
    if (selectedRows.length === 0) {
      alert('Please select at least one task to update');
      return;
    }
    alert(`Mass updating ${selectedRows.length} task(s)`);
    // TODO: Implement mass update logic
    setIsActionsOpen(false);
  };

  const handleDelete = () => {
    setSelectedAction('Delete');
    if (selectedRows.length === 0) {
      alert('Please select at least one task to delete');
      return;
    }
    const confirmed = confirm(`Are you sure you want to delete ${selectedRows.length} task(s)?`);
    if (confirmed) {
      alert(`Deleted ${selectedRows.length} task(s)`);
      setSelectedRows([]);
      // TODO: Implement delete logic
    }
    setIsActionsOpen(false);
  };

  const handleExportCalendar = () => {
    setSelectedAction('Export Calendar');
    alert('Exporting tasks to calendar...');
    // TODO: Implement export to calendar logic
    setIsActionsOpen(false);
  };

  const handleChangeTaskOwner = () => {
    setSelectedAction('Change Task Owner');
    if (selectedRows.length === 0) {
      alert('Please select at least one task to change owner');
      return;
    }
    const newOwner = prompt('Enter new task owner name:');
    if (newOwner) {
      alert(`Changed owner to ${newOwner} for ${selectedRows.length} task(s)`);
      // TODO: Implement change owner logic
    }
    setIsActionsOpen(false);
  };

  const handleExportTasks = () => {
    setSelectedAction('Export Tasks');
    alert('Exporting tasks to CSV...');
    // TODO: Implement export to CSV logic
    setIsActionsOpen(false);
  };

  const handleResetFilters = () => {
    setSelectedAction('Reset All Filters');
    setSearchQuery('');
    alert('All filters have been reset');
    setIsActionsOpen(false);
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
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-semibold text-gray-900">Manage Tasks</h2>
                <InfoIcon />
              </div>
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                  Create List View
                </button>
                <button
                  onClick={() => setViewMode('calendar')}
                  className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${viewMode === 'calendar' ? 'bg-blue-600 text-white' : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                >
                  Calendar View
                </button>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <PlusIcon />
                </button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="flex items-center gap-3 mb-4">
              {/* Search Tasks */}
              <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg flex-1 max-w-md bg-white">
                <input
                  type="text"
                  placeholder="Search Tasks"
                  className="bg-transparent border-none text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none w-full"
                />
                <SearchIcon />
              </div>

              <div className="flex-1"></div>

              {/* Actions Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsActionsOpen(!isActionsOpen)}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium bg-white"
                >
                  {selectedAction}
                  <ChevronDownIcon />
                </button>

                {isActionsOpen && (
                  <>
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setIsActionsOpen(false)}
                    />

                    {/* Dropdown Menu */}
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1">
                      <button
                        onClick={handleMassUpdate}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Mass Update
                      </button>
                      <button
                        onClick={handleDelete}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Delete
                      </button>
                      <button
                        onClick={handleExportCalendar}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Export Calendar
                      </button>
                      <button
                        onClick={handleChangeTaskOwner}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Change Task Owner
                      </button>
                      <button
                        onClick={handleExportTasks}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Export Tasks
                      </button>
                      <button
                        onClick={handleResetFilters}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Filters Row */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* All Task Types */}
                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                  <option>All Task Types</option>
                  <option>Call</option>
                  <option>Email</option>
                  <option>Meeting</option>
                  <option>Follow-up</option>
                </select>

                {/* Pending & Overdue */}
                <Dropdown
                  options={[
                    { value: 'All Statuses', label: 'All Statuses' },
                    { value: 'Pending', label: 'Pending' },
                    { value: 'Overdue', label: 'Overdue' },
                    { value: 'Pending and Overdue', label: 'Pending and Overdue' },
                    { value: 'Completed', label: 'Completed' },
                    { value: 'Cancelled', label: 'Cancelled' }
                  ]}
                  value={statusFilter}
                  onChange={setStatusFilter}
                  placeholder="Select Status"
                  className="min-w-[180px]"
                />

                {/* Me (Manish Kumar) */}
                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                  <option>Me (Manish Kumar)</option>
                  <option>All Users</option>
                  <option>Unassigned</option>
                </select>

                {/* Schedule */}
                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                  <option>Schedule</option>
                  <option>Today</option>
                  <option>This Week</option>
                  <option>This Month</option>
                </select>

                {/* Custom */}
                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                  <option>Custom</option>
                  <option>High Priority</option>
                  <option>Low Priority</option>
                </select>

                {/* Date Range */}
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <input
                      type="date"
                      defaultValue="2025-12-12"
                      className="px-3 py-2 pr-8 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                    />
                    <CalendarIcon />
                  </div>
                  <div className="relative">
                    <input
                      type="date"
                      defaultValue="2025-12-12"
                      className="px-3 py-2 pr-8 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                    />
                    <CalendarIcon />
                  </div>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                    Go
                  </button>
                </div>
              </div>
            </div>

            {/* Data Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="w-12 px-4 py-3"></th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">TASK ID</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">SUBJECT</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">STATUS</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">DUE DATE</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">REMINDER</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">CREATED BY</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">TASK OWNER</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredTasks.length > 0 ? (
                      filteredTasks.map((task) => (
                        <tr key={task.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedRows.includes(task.id)}
                              onChange={() => toggleRowSelection(task.id)}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">{task.taskId}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className={`w-1 h-8 rounded ${task.tagColor === 'blue' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                              <div>
                                <div className="text-sm text-gray-900">{task.subject}</div>
                                <div className="text-xs text-gray-500">{task.subjectTag}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-red-50 text-red-700">
                              {task.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{task.dueDate}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{task.reminder}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{task.createdBy}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{task.taskOwner}</td>
                          <td className="px-4 py-3">
                            <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                              <SettingsIcon />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={9} className="px-4 py-12 text-center">
                          <div className="flex flex-col items-center justify-center">
                            <div className="text-gray-400 mb-2">
                              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mx-auto">
                                <path d="M21 36C29.2843 36 36 29.2843 36 21C36 12.7157 29.2843 6 21 6C12.7157 6 6 12.7157 6 21C6 29.2843 12.7157 36 21 36Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M42 42L32 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </div>
                            <p className="text-gray-500 font-medium">No tasks found for "{searchQuery}"</p>
                            <p className="text-gray-400 text-sm mt-1">Try adjusting your search terms</p>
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
                    className="px-2 py-1 border border-gray-200 rounded text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">1-1 of 2</span>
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
        />
      </div>
    </div>
  );
}