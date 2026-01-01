// Global search utility to search across all pages and data

export type SearchResultType = 'navigation' | 'patient' | 'task' | 'list' | 'activity' | 'campaign';

export interface SearchResult {
    id: string;
    type: SearchResultType;
    title: string;
    subtitle?: string;
    description?: string;
    page: string;
    route: string;
    icon?: string;
}

// This will be populated with actual data from your backend
// For now, using sample data from all pages
export const getAllSearchableData = (): SearchResult[] => {
    return [
        // Navigation items
        { id: 'nav-1', type: 'navigation', title: 'Dashboard', page: 'Dashboard', route: '/dashboard', icon: '📊' },
        { id: 'nav-2', type: 'navigation', title: 'Email Campaigns', page: 'Email Campaigns', route: '/email-campaigns', icon: '📧' },
        { id: 'nav-3', type: 'navigation', title: 'Smart Views', page: 'Smart Views', route: '/smart-views', icon: '👁️' },
        { id: 'nav-4', type: 'navigation', title: 'Manage Patients', page: 'Manage Patients', route: '/manage-patients', icon: '👥' },
        { id: 'nav-5', type: 'navigation', title: 'Manage Opportunities', page: 'Manage Opportunities', route: '/manage-opportunities', icon: '💼' },
        { id: 'nav-6', type: 'navigation', title: 'Manage Activities', page: 'Manage Activities', route: '/manage-activities', icon: '📈' },
        { id: 'nav-7', type: 'navigation', title: 'Manage Tasks', page: 'Manage Tasks', route: '/manage-tasks', icon: '✓' },
        { id: 'nav-8', type: 'navigation', title: 'Manage Lists', page: 'Manage Lists', route: '/manage-lists', icon: '📋' },

        // Smart Views - Patient Activities
        { id: 'activity-1', type: 'activity', title: 'Nilay Dutta', subtitle: 'Received Image', description: '12/22/2025 08:27 PM', page: 'Smart Views', route: '/smart-views' },
        { id: 'activity-2', type: 'activity', title: 'Nilay Dutta', subtitle: 'ERADSSSS ASSASSIN\'S CREED', description: '12/22/2025 08:27 PM', page: 'Smart Views', route: '/smart-views' },
        { id: 'activity-3', type: 'activity', title: 'Nilay Dutta', subtitle: 'Received Image', description: '12/22/2025 08:26 PM', page: 'Smart Views', route: '/smart-views' },
        { id: 'activity-4', type: 'activity', title: 'Nitish Ydv', subtitle: 'Others', description: '12/22/2025 05:15 PM', page: 'Smart Views', route: '/smart-views' },
        { id: 'activity-5', type: 'activity', title: 'Ranvir Devi', subtitle: 'Me CRPF se hu hamara CAHT AYUSHMAN CARD', description: '12/22/2025 05:14 PM', page: 'Smart Views', route: '/smart-views' },
        { id: 'activity-6', type: 'activity', title: 'Nitish Ydv', subtitle: 'Hlo', description: '12/22/2025 05:14 PM', page: 'Smart Views', route: '/smart-views' },

        // Manage Tasks
        { id: 'task-1', type: 'task', title: 'T5758946', subtitle: 'COMPLETED:RMO CONSULTATION', description: 'Dataism - Overdue', page: 'Manage Tasks', route: '/manage-tasks' },
        { id: 'task-2', type: 'task', title: 'T5758249', subtitle: 'FOLLOW UP:[INBOUND_CONSULTATION]', description: 'Fat Choom - Overdue', page: 'Manage Tasks', route: '/manage-tasks' },

        // Manage Lists
        { id: 'list-1', type: 'list', title: 'Starred Patients', subtitle: 'Static List', description: '1 member - Created by Manish Kumar', page: 'Manage Lists', route: '/manage-lists' },
    ];
};

export const searchGlobally = (query: string): SearchResult[] => {
    if (!query.trim()) return [];

    const allData = getAllSearchableData();
    const lowerQuery = query.toLowerCase();

    return allData.filter(item => {
        return (
            item.title.toLowerCase().includes(lowerQuery) ||
            (item.subtitle && item.subtitle.toLowerCase().includes(lowerQuery)) ||
            (item.description && item.description.toLowerCase().includes(lowerQuery)) ||
            item.page.toLowerCase().includes(lowerQuery)
        );
    }).slice(0, 8); // Limit to 8 results
};

export const getTypeLabel = (type: SearchResultType): string => {
    const labels: Record<SearchResultType, string> = {
        navigation: 'Page',
        patient: 'Patient',
        task: 'Task',
        list: 'List',
        activity: 'Activity',
        campaign: 'Campaign',
    };
    return labels[type];
};

export const getTypeColor = (type: SearchResultType): string => {
    const colors: Record<SearchResultType, string> = {
        navigation: 'bg-blue-100 text-blue-700',
        patient: 'bg-green-100 text-green-700',
        task: 'bg-purple-100 text-purple-700',
        list: 'bg-orange-100 text-orange-700',
        activity: 'bg-pink-100 text-pink-700',
        campaign: 'bg-indigo-100 text-indigo-700',
    };
    return colors[type];
};
