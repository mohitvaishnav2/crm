'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import LeftSidebar from '../left-sidebar/page';
import Header from '../../components/Header';
import AddPatientModal from '../../components/AddPatientModal';
import Dropdown from '../../components/Dropdown';
import ImportPatientsModal from '../../components/ImportPatientsModal';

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

const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="stroke-current text-gray-600">
    <path d="M4 6L8 10L12 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const FilterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="stroke-current text-gray-600">
    <path d="M3 3H15L10 9V14L8 15V9L3 3Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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

export default function ManagePatientsPage() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState('Manage Patients');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [patientStatus, setPatientStatus] = useState('Prospect');
  const [patientSource, setPatientSource] = useState('Inbound Phone Call');
  const [owner, setOwner] = useState('Manish Kumar');
  const [dataRange, setDataRange] = useState('Last Activity');
  const [timeFilter, setTimeFilter] = useState('All Time');
  const [searchQuery, setSearchQuery] = useState('');
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState('Actions');

  // Simulated data - will be replaced with backend data
  const totalRecords = 80; // Temporary: simulating 80 records to test pagination
  const totalPages = Math.max(1, Math.ceil(totalRecords / rowsPerPage));
  const startRecord = (currentPage - 1) * rowsPerPage + 1;
  const endRecord = Math.min(currentPage * rowsPerPage, totalRecords);

  const handlePreviousPage = () => {
    console.log('Previous clicked, current page:', currentPage);
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    console.log('Next clicked, current page:', currentPage, 'total pages:', totalPages);
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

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
                <h2 className="text-2xl font-semibold text-gray-900">Manage Patients</h2>
                <InfoIcon />
              </div>
            </div>

            {/* Search and Actions */}
            <div className="flex items-center gap-3 mb-4">
              {/* Search Patients */}
              <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg flex-1 max-w-md bg-white">
                <input
                  type="text"
                  placeholder="Search Patients"
                  className="bg-transparent border-none text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none w-full"
                />
                <SearchIcon />
              </div>

              {/* Advanced Search */}
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium bg-white">
                <FilterIcon />
                Advanced Search
              </button>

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
                        onClick={() => {
                          setSelectedAction('Mass Update');
                          setIsActionsOpen(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Mass Update
                      </button>
                      <button
                        onClick={() => {
                          setSelectedAction('Delete');
                          setIsActionsOpen(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => {
                          setSelectedAction('Export Calendar');
                          setIsActionsOpen(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Export Calendar
                      </button>
                      <button
                        onClick={() => {
                          setSelectedAction('Change Patient Owner');
                          setIsActionsOpen(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Change Patient Owner
                      </button>
                      <button
                        onClick={() => {
                          setSelectedAction('Export Patients');
                          setIsActionsOpen(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Export Patients
                      </button>
                      <button
                        onClick={() => {
                          setSelectedAction('Reset All Filters');
                          setIsActionsOpen(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Import Patients */}
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium bg-white"
              >
                <DownloadIcon />
                Import Patients
              </button>

              {/* Add Button */}
              <button
                className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <PlusIcon />
              </button>
            </div>

            {/* Filters */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Patient Status */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Patient Status:</span>
                  <Dropdown
                    options={[
                      { value: 'All', label: 'All' },
                      { value: 'Prospect', label: 'Prospect' },
                      { value: 'Interested', label: 'Interested' },
                      { value: 'Qualified lead', label: 'Qualified lead' },
                      { value: 'Follow Up', label: 'Follow Up' },
                      { value: 'Call Back', label: 'Call Back' },
                      { value: 'Appointment', label: 'Appointment' },
                      { value: 'Confirmed', label: 'Confirmed' },
                      { value: 'Appointment Reschedule', label: 'Appointment Reschedule' },
                      { value: 'Attended', label: 'Attended' },
                      { value: 'Medication', label: 'Medication' },
                      { value: 'Inbound', label: 'Inbound' },
                      { value: 'Homecare', label: 'Homecare' },
                      { value: 'On Site Visit', label: 'On Site Visit' },
                      { value: 'RMO', label: 'RMO' },
                      { value: 'Recapture', label: 'Recapture' },
                      { value: 'Post OPD - Investigation', label: 'Post OPD - Investigation' },
                      { value: 'Post OPD - Medication', label: 'Post OPD - Medication' },
                      { value: 'Post OPD - Admission', label: 'Post OPD - Admission' },
                      { value: 'Suggested', label: 'Suggested' },
                      { value: 'Post OPD - Admitted', label: 'Post OPD - Admitted' }
                    ]}
                    value={patientStatus}
                    onChange={setPatientStatus}
                    placeholder="Select Status"
                    className="min-w-[150px]"
                  />
                </div>

                {/* Patient Source */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Patient Source:</span>
                  <Dropdown
                    options={[
                      { value: 'Google Form', label: 'Google Form' },
                      { value: 'Hospital', label: 'Hospital' },
                      { value: 'Import Sales', label: 'Import Sales' },
                      { value: 'Inbound Email', label: 'Inbound Email' },
                      { value: 'Inbound Phone Call', label: 'Inbound Phone Call' },
                      { value: 'International Patient', label: 'International Patient' },
                      { value: 'IPD LGF', label: 'IPD LGF' },
                      { value: 'Landing Page', label: 'Landing Page' },
                      { value: 'Organic Search', label: 'Organic Search' },
                      { value: 'Outbound Phone Call', label: 'Outbound Phone Call' },
                      { value: 'Patient Experience Referral', label: 'Patient Experience Referral' },
                      { value: 'Patient Referral', label: 'Patient Referral' },
                      { value: 'Pay Per Click Ads', label: 'Pay Per Click Ads' },
                      { value: 'Polyclinic LGF', label: 'Polyclinic LGF' },
                      { value: 'Practo', label: 'Practo' },
                      { value: 'Pradha Homecare', label: 'Pradha Homecare' },
                      { value: 'PSU', label: 'PSU' },
                      { value: 'PSU Corporate', label: 'PSU Corporate' },
                      { value: 'Pvt. Corporate', label: 'Pvt. Corporate' },
                      { value: 'RWA', label: 'RWA' },
                      { value: 'Sanjeevi GN', label: 'Sanjeevi GN' },
                      { value: 'Social Media', label: 'Social Media' },
                      { value: 'Spam', label: 'Spam' },
                      { value: 'Trade', label: 'Trade' },
                      { value: 'Unknown', label: 'Unknown' },
                      { value: 'Walk-in', label: 'Walk-in' },
                      { value: 'Web Form', label: 'Web Form' },
                      { value: 'Website', label: 'Website' },
                      { value: 'WhatsApp', label: 'WhatsApp' },
                      { value: 'WhatsApp Digital Marketing LP', label: 'WhatsApp Digital Marketing LP' },
                      { value: 'WhatsApp Lab', label: 'WhatsApp Lab' },
                      { value: 'WhatsApp Pharmacy', label: 'WhatsApp Pharmacy' },
                      { value: 'WhatsApp Support', label: 'WhatsApp Support' },
                      { value: 'WhatsApp GN', label: 'WhatsApp GN' },
                      { value: 'WhatsApp Polyclinic', label: 'WhatsApp Polyclinic' }
                    ]}
                    value={patientSource}
                    onChange={setPatientSource}
                    placeholder="Select Source"
                    className="min-w-[180px]"
                  />
                </div>

                {/* Owner */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Owner:</span>
                  <Dropdown
                    options={[
                      { value: 'Manish Kumar', label: 'Manish Kumar' },
                      { value: 'All Owners', label: 'All Owners' }
                    ]}
                    value={owner}
                    onChange={setOwner}
                    placeholder="Select Owner"
                    className="min-w-[150px]"
                  />
                </div>

                {/* Data Range */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Data Range:</span>
                  <Dropdown
                    options={[
                      { value: 'Last Activity', label: 'Last Activity' },
                      { value: 'Created On', label: 'Created On' },
                      { value: 'Modified On', label: 'Modified On' }
                    ]}
                    value={dataRange}
                    onChange={setDataRange}
                    placeholder="Select Range"
                    className="min-w-[150px]"
                  />
                </div>

                {/* All Time */}
                <Dropdown
                  options={[
                    { value: 'All Time', label: 'All Time' },
                    { value: 'Custom', label: 'Custom' },
                    { value: 'Yesterday', label: 'Yesterday' },
                    { value: 'Today', label: 'Today' },
                    { value: 'Last Week', label: 'Last Week' },
                    { value: 'This Week', label: 'This Week' },
                    { value: 'Last Month', label: 'Last Month' },
                    { value: 'This Month', label: 'This Month' },
                    { value: 'Last Year', label: 'Last Year' },
                    { value: 'This Year', label: 'This Year' },
                    { value: 'Last 7 Days', label: 'Last 7 Days' },
                    { value: 'Last 30 Days', label: 'Last 30 Days' }
                  ]}
                  value={timeFilter}
                  onChange={setTimeFilter}
                  placeholder="Select Time"
                  className="min-w-[130px]"
                />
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
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">PATIENT ORIGIN</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">PATIENT SCORE</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">PATIENT STAGE</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">CREATED ON</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">UTM SOURCE</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">MODIFIED ON</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">OWNER</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    <tr>
                      <td colSpan={10} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="text-gray-400 mb-2">
                            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mx-auto">
                              <path d="M40 40V36C40 33.8783 39.1571 31.8434 37.6569 30.3431C36.1566 28.8429 34.1217 28 32 28H16C13.8783 28 11.8434 28.8429 10.3431 30.3431C8.84285 31.8434 8 33.8783 8 36V40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M24 20C28.4183 20 32 16.4183 32 12C32 7.58172 28.4183 4 24 4C19.5817 4 16 7.58172 16 12C16 16.4183 19.5817 20 24 20Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                          <p className="text-gray-500 font-medium">No Records To Display!</p>
                          <p className="text-gray-400 text-sm mt-1">Add your first patient to get started</p>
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
                  <Dropdown
                    options={[
                      { value: '10', label: '10' },
                      { value: '20', label: '20' },
                      { value: '50', label: '50' },
                      { value: '100', label: '100' }
                    ]}
                    value={rowsPerPage.toString()}
                    onChange={(value) => setRowsPerPage(Number(value))}
                    placeholder="10"
                    className="min-w-[80px]"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">{startRecord}-{endRecord} of {totalRecords}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handlePreviousPage}
                      disabled={currentPage === 1}
                      className="p-1.5 hover:bg-gray-100 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronLeftIcon />
                    </button>
                    <button
                      onClick={handleNextPage}
                      disabled={currentPage >= totalPages}
                      className="p-1.5 hover:bg-gray-100 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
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

        {/* Import Patients Modal */}
        <ImportPatientsModal
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          onSuccess={() => {
            setIsImportModalOpen(false);
            // Ideally refresh list here
            console.log('Refresh list');
          }}
        />
      </div>
    </div>
  );
}