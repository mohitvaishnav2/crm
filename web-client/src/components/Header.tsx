'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { searchGlobally, getTypeLabel, getTypeColor, type SearchResult } from '../utils/globalSearch';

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

const CloseIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="stroke-current text-gray-400">
        <path d="M12 4L4 12M4 4L12 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const ArrowRightIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="stroke-current text-gray-400">
        <path d="M6 12L10 8L6 4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

interface HeaderProps {
    onMenuClick?: () => void;
    userName?: string;
    userRole?: string;
    onSearch?: (query: string) => void;
}

export default function Header({
    onMenuClick,
    userName = "Manish Kumar",
    userRole = "Executive",
    onSearch
}: HeaderProps) {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const searchRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);

        // Get global search results
        const results = searchGlobally(query);
        setSearchResults(results);
        setShowDropdown(results.length > 0);
        setSelectedIndex(-1);

        // Still call the onSearch prop for sidebar filtering
        if (onSearch) {
            onSearch(query);
        }
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        setSearchResults([]);
        setShowDropdown(false);
        setSelectedIndex(-1);
        if (onSearch) {
            onSearch('');
        }
    };

    const handleResultClick = (result: SearchResult) => {
        router.push(result.route);
        setSearchQuery('');
        setSearchResults([]);
        setShowDropdown(false);
        if (onSearch) {
            onSearch('');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!showDropdown || searchResults.length === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev => (prev < searchResults.length - 1 ? prev + 1 : prev));
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
                break;
            case 'Enter':
                e.preventDefault();
                if (selectedIndex >= 0 && selectedIndex < searchResults.length) {
                    handleResultClick(searchResults[selectedIndex]);
                }
                break;
            case 'Escape':
                setShowDropdown(false);
                setSelectedIndex(-1);
                break;
        }
    };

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
                {/* Search Bar with Dropdown */}
                <div ref={searchRef} className="hidden md:block relative">
                    <div className="w-[320px] h-10 bg-gray-50 border border-gray-200 rounded-lg flex items-center px-3.5 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
                        <SearchIcon />
                        <input
                            type="text"
                            placeholder="Search anything..."
                            value={searchQuery}
                            onChange={handleSearchChange}
                            onKeyDown={handleKeyDown}
                            onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                            className="bg-transparent border-none w-full ml-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
                        />
                        {searchQuery && (
                            <button
                                onClick={handleClearSearch}
                                className="p-1 hover:bg-gray-200 rounded transition-colors"
                                title="Clear search"
                            >
                                <CloseIcon />
                            </button>
                        )}
                    </div>

                    {/* Search Suggestions Dropdown */}
                    {showDropdown && searchResults.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-[400px] overflow-y-auto z-50">
                            <div className="p-2">
                                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-3 py-2">
                                    Search Results ({searchResults.length})
                                </div>
                                {searchResults.map((result, index) => (
                                    <button
                                        key={result.id}
                                        onClick={() => handleResultClick(result)}
                                        className={`w-full text-left px-3 py-2.5 rounded-md transition-colors ${index === selectedIndex
                                                ? 'bg-blue-50 border border-blue-200'
                                                : 'hover:bg-gray-50'
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex-shrink-0 mt-0.5">
                                                <span className="text-lg">{result.icon || '📄'}</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-sm font-medium text-gray-900 truncate">
                                                        {result.title}
                                                    </span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-full ${getTypeColor(result.type)}`}>
                                                        {getTypeLabel(result.type)}
                                                    </span>
                                                </div>
                                                {result.subtitle && (
                                                    <div className="text-xs text-gray-600 truncate mb-0.5">
                                                        {result.subtitle}
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                                    <span>{result.page}</span>
                                                    {result.description && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="truncate">{result.description}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex-shrink-0">
                                                <ArrowRightIcon />
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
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
