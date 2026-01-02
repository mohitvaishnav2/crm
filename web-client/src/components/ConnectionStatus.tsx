'use client';

import React from 'react';
import { useBackendHealth } from '../hooks/useApi';

interface ConnectionStatusProps {
  className?: string;
}

export default function ConnectionStatus({ className = '' }: ConnectionStatusProps) {
  const { data, loading, error } = useBackendHealth();

  const getStatus = () => {
    if (loading && !data) return 'checking';
    if (error || !data) return 'disconnected';
    return 'connected';
  };

  const status = getStatus();

  const getStatusColor = () => {
    switch (status) {
      case 'connected':
        return 'bg-green-500';
      case 'disconnected':
        return 'bg-red-500';
      case 'checking':
        return 'bg-yellow-500';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'connected':
        return data ? `Connected to ${data.service}` : 'Connected';
      case 'disconnected':
        return error || 'Backend Disconnected';
      case 'checking':
        return 'Checking connection...';
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`w-2 h-2 rounded-full ${getStatusColor()} ${status === 'checking' ? 'animate-pulse' : ''}`} />
      <span className="text-xs text-gray-600">{getStatusText()}</span>
    </div>
  );
}
