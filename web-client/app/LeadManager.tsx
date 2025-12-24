'use client';

import { useState, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Lead {
  id: number;
  name: string;
  email: string;
  source: string;
  status: string;
  createdAt: string;
}

export default function LeadManager() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    source: 'web-client'
  });

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/leads`);
      if (!res.ok) throw new Error('Failed to fetch leads');
      const data = await res.json();
      setLeads(data);
    } catch (err) {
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

      if (!res.ok) throw new Error('Failed to create lead');
      
      const newLead = await res.json();
      setLeads([newLead, ...leads]);
      setFormData({ name: '', email: '', source: 'web-client' });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create lead');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-8">
      <div className="bg-white dark:bg-zinc-800 p-6 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-700">
        <h2 className="text-xl font-bold mb-4 dark:text-white">Create New Lead</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2 border rounded dark:bg-zinc-700 dark:border-zinc-600 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full p-2 border rounded dark:bg-zinc-700 dark:border-zinc-600 dark:text-white"
              required
            />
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
                  <th className="p-3 dark:text-gray-300">Status</th>
                  <th className="p-3 dark:text-gray-300">Created At</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b last:border-0 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-750">
                    <td className="p-3 dark:text-gray-400">#{lead.id}</td>
                    <td className="p-3 dark:text-white font-medium">{lead.name}</td>
                    <td className="p-3 dark:text-gray-400">{lead.email}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        lead.status === 'new' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {lead.status}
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
