'use client';

import React, { useState, useRef } from 'react';
import { api } from '../lib/api';

// --- Icons ---
const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-gray-600">
    <path d="M15 5L5 15M5 5L15 15" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const UploadIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="stroke-current text-gray-400">
    <path d="M12 16V4M12 4L7 9M12 4L17 9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4 18V20H20V18" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CheckCircleIcon = () => (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="text-green-500">
        <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="2" />
        <path d="M14 24L20 30L34 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const AlertIcon = () => (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="text-red-500">
        <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="2" />
        <path d="M24 12V24M24 32H24.02" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

interface ImportPatientsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ImportPatientsModal({ isOpen, onClose, onSuccess }: ImportPatientsModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ total: number; success: number; failed: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClose = () => {
    setFile(null);
    setUploadResult(null);
    setError(null);
    setIsUploading(false);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
        if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
            setError('Please upload a valid CSV file.');
            return;
        }
        setFile(selectedFile);
        setError(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
        if (droppedFile.type !== 'text/csv' && !droppedFile.name.endsWith('.csv')) {
            setError('Please upload a valid CSV file.');
            return;
        }
        setFile(droppedFile);
        setError(null);
    }
  };

  const parseCSV = (text: string) => {
    const lines = text.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    // Expected headers to map (flexible matching)
    // We map CSV headers to DTO keys
    const result = [];
    
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        // Simple CSV split (handling quotes is better but keeping it simple for now as requested)
        // For a more robust solution, we'd use a library or regex.
        // Assuming simple CSV for now.
        const values = line.split(',').map(v => v.trim());
        const obj: any = {};
        
        headers.forEach((header, index) => {
            const value = values[index];
            if (value === undefined) return;
            
            // Map common CSV headers to DTO
            const key = header.toLowerCase().replace(/[^a-z0-9]/g, '');
            
            if (key === 'firstname') obj.firstName = value;
            else if (key === 'lastname') obj.lastName = value;
            else if (key === 'email') obj.email = value;
            else if (key === 'phone' || key === 'contactnumber' || key === 'mobile') obj.contactNumber = value;
            else if (key === 'address') obj.address = value;
            else if (key === 'city') obj.city = value;
            else if (key === 'state') obj.state = value;
            else if (key === 'gender') obj.gender = value;
            else if (key === 'zip' || key === 'zipcode' || key === 'postalcode') obj.address = (obj.address ? obj.address + ' ' : '') + value; // Fallback
        });

        // Basic validation
        if (obj.firstName && obj.lastName && obj.contactNumber) {
            result.push(obj);
        }
    }
    return result;
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
        const text = e.target?.result as string;
        try {
            const data = parseCSV(text);
            
            if (data.length === 0) {
                setError('No valid data found in CSV. Please check the format.');
                setIsUploading(false);
                return;
            }

            const response = await api.leads.createBulk(data);
            setUploadResult(response);
            if (response.success > 0) {
                setTimeout(() => {
                    onSuccess();
                    // Don't close immediately so user can see the result
                }, 2000);
            }
        } catch (err) {
            console.error('Upload failed', err);
            setError('Failed to upload patients. Please try again.');
        } finally {
            setIsUploading(false);
        }
    };
    reader.readAsText(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && handleClose()}>
        <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900">Import Patients</h3>
                <button onClick={handleClose} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                    <CloseIcon />
                </button>
            </div>

            <div className="p-6">
                {!uploadResult ? (
                    <>
                        <div 
                            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                                isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-400 hover:bg-gray-50'
                            }`}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept=".csv"
                                onChange={handleFileChange}
                            />
                            
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                                    <UploadIcon />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">
                                        Click to upload or drag and drop
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        CSV files only
                                    </p>
                                </div>
                            </div>
                        </div>

                        {file && (
                            <div className="mt-4 flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-xs">
                                    CSV
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                                    <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                                </div>
                                <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="text-gray-400 hover:text-red-500">
                                    <CloseIcon />
                                </button>
                            </div>
                        )}

                        {error && (
                            <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                                {error}
                            </div>
                        )}

                        <div className="mt-6 flex justify-end gap-3">
                            <button 
                                onClick={handleClose}
                                className="px-4 py-2 text-sm text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleUpload}
                                disabled={!file || isUploading}
                                className="px-4 py-2 text-sm text-white font-medium bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {isUploading ? 'Importing...' : 'Import Patients'}
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="text-center py-4">
                        {uploadResult.failed === 0 ? (
                            <>
                                <div className="flex justify-center mb-4">
                                    <CheckCircleIcon />
                                </div>
                                <h4 className="text-xl font-bold text-gray-900 mb-2">Import Successful!</h4>
                                <p className="text-gray-600 mb-6">
                                    Successfully imported {uploadResult.success} patients.
                                </p>
                            </>
                        ) : (
                            <>
                                <div className="flex justify-center mb-4">
                                    <AlertIcon />
                                </div>
                                <h4 className="text-xl font-bold text-gray-900 mb-2">Import Completed with Errors</h4>
                                <p className="text-gray-600 mb-6">
                                    Imported {uploadResult.success} patients. Failed to import {uploadResult.failed} patients.
                                </p>
                                {/* We could list errors here if results detailed them, but keeping simple for now */}
                            </>
                        )}
                        
                        <button 
                            onClick={handleClose}
                            className="w-full px-4 py-2 text-sm text-gray-700 font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
}
