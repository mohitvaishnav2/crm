'use client';

import React from 'react';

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

interface HeaderProps {
    onMenuClick?: () => void;
    userName?: string;
    userRole?: string;
}

export default function Header({
    onMenuClick,
    userName = "Manish Kumar",
    userRole = "Executive"
}: HeaderProps) {
    return (
        <header className="h-[72px] bg-white border-b border-gray-200 flex items-center px-6 justify-between flex-shrink-0 sticky top-0 z-30">
            <div className="flex items-center gap-4">
                {onMenuClick && (
                    <button
                        onClick={onMenuClick}
                        className="lg:hidden p-2 -ml-2 text-gray-800 hover:bg-gray-100 rounded-md"
                    >
                        <MenuIcon />
                    </button>
                )}
                <h1 className="text-lg font-normal text-gray-800 hidden sm:block">
                    Welcome, <span className="text-blue-600 font-medium">{userName}</span>
                </h1>
            </div>

            <div className="flex items-center gap-4">
                {/* Search Bar */}
                <div className="hidden md:flex w-[280px] h-10 bg-gray-50 border border-gray-200 rounded-lg items-center px-3.5 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
                    <SearchIcon />
                    <input
                        type="text"
                        placeholder="Search"
                        className="bg-transparent border-none w-full ml-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
                    />
                </div>

                {/* Bell Icon */}
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <BellIcon />
                </button>

                {/* User Profile */}
                <div className="flex items-center gap-2.5 pl-3 border-l border-gray-200">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-medium">
                            {userName.split(' ').map(n => n[0]).join('')}
                        </span>
                    </div>
                    <div className="hidden sm:block">
                        <div className="text-sm font-medium text-gray-800">{userName}</div>
                        <div className="text-xs text-gray-500">{userRole}</div>
                    </div>
                    <button className="p-1 hover:bg-gray-100 rounded transition-colors hidden sm:block">
                        <ChevronDownIcon />
                    </button>
                </div>
            </div>
        </header>
    );
}
