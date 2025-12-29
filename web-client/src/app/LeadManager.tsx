'use client';

import { useState, useEffect } from 'react';

// Use EXTERNAL_API_URL for client-side requests (browser), falls back to API_URL for SSR
// For client-side rendering, we need to use the host's localhost, not the container name
const API_URL = typeof window !== 'undefined' 
  ? 'http://localhost:8080'  // Client-side: use host's localhost
  : (process.env.NEXT_PUBLIC_API_URL || 'http://crm-app:8080'); // Server-side: use container name

console.log('API_URL:', API_URL);

interface Lead {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  address: string;
  city: string;
  state: string;
  leadSource?: string;
  leadStage?: string;
  createdAt: string;
}

export default function LeadManager() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    address: '',
    city: '',
    state: '',
    leadSource: 'WhatsApp' as const,
  });

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Fetching leads from:', `${API_URL}/leads`);
      const res = await fetch(`${API_URL}/leads`);
      console.log('Response status:', res.status);
      if (!res.ok) throw new Error(`Failed to fetch leads: ${res.status}`);
      const data = await res.json();
      console.log('Leads data:', data);
      setLeads(data);
    } catch (err) {
      console.error('Error fetching leads:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to create lead');
      }
      
      const newLead = await res.json();
      setLeads([newLead, ...leads]);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '',
        address: '',
        city: '',
        state: '',
        leadSource: 'WhatsApp',
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create lead');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-8">
      <div className="bg-white dark:bg-zinc-800 p-6 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-700">
        <h2 className="text-xl font-bold mb-4 dark:text-white">Create New Lead</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">First Name *</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full p-2 border rounded dark:bg-zinc-700 dark:border-zinc-600 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Last Name *</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full p-2 border rounded dark:bg-zinc-700 dark:border-zinc-600 dark:text-white"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full p-2 border rounded dark:bg-zinc-700 dark:border-zinc-600 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Contact Number *</label>
              <input
                type="tel"
                value={formData.contactNumber}
                onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                className="w-full p-2 border rounded dark:bg-zinc-700 dark:border-zinc-600 dark:text-white"
                pattern="[0-9]{10,}"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Address *</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full p-2 border rounded dark:bg-zinc-700 dark:border-zinc-600 dark:text-white"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">City *</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full p-2 border rounded dark:bg-zinc-700 dark:border-zinc-600 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">State *</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full p-2 border rounded dark:bg-zinc-700 dark:border-zinc-600 dark:text-white"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
          >
            Create Lead
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-zinc-800 p-6 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold dark:text-white">Leads ({leads.length})</h2>
          <button onClick={fetchLeads} className="text-blue-600 hover:underline dark:text-blue-400">
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="dark:text-gray-400">Loading leads...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : leads.length === 0 ? (
          <p className="dark:text-gray-400">No leads found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b dark:border-zinc-700">
                  <th className="p-3 dark:text-gray-300">ID</th>
                  <th className="p-3 dark:text-gray-300">Name</th>
                  <th className="p-3 dark:text-gray-300">Email</th>
                  <th className="p-3 dark:text-gray-300">Contact</th>
                  <th className="p-3 dark:text-gray-300">City</th>
                  <th className="p-3 dark:text-gray-300">Stage</th>
                  <th className="p-3 dark:text-gray-300">Created At</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b last:border-0 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-750">
                    <td className="p-3 dark:text-gray-400">#{lead.id}</td>
                    <td className="p-3 dark:text-white font-medium">{lead.firstName} {lead.lastName}</td>
                    <td className="p-3 dark:text-gray-400">{lead.email}</td>
                    <td className="p-3 dark:text-gray-400">{lead.contactNumber}</td>
                    <td className="p-3 dark:text-gray-400">{lead.city}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        lead.leadStage === 'prospect' ? 'bg-blue-100 text-blue-800' : 
                        lead.leadStage === 'qualified_lead' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {lead.leadStage || 'prospect'}
                      </span>
                    </td>
                    <td className="p-3 dark:text-gray-400 text-sm">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
