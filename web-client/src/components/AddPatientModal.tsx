'use client';

import React, { useState } from 'react';
import Dropdown from './Dropdown';
import {z} from 'zod'
import { api } from '../lib/api';

// --- Icons ---
const CloseIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="stroke-current text-gray-600">
        <path d="M15 5L5 15M5 5L15 15" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

interface AddPatientModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function AddPatientModal({ isOpen, onClose, onSuccess }: AddPatientModalProps) {
    const [currentStep, setCurrentStep] = useState(1);
    const [showSuccess, setShowSuccess] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        // Step 1: Personal Details
        fullName: '',
        age: '',
        dateOfBirth: '',
        gender: '',
        relationshipStatus: '',
        maritalStatus: '',
        // Step 2: Contact & Address
        mobile: '',
        alternateMobile: '',
        mobileNumberSameAsPhone: 'Yes',
        email: '',
        address: '',
        province: '',
        zipCode: '',
        state: '',
        city: '',
        // Step 3: Medical Details
        uhid: '',
        patientType: '',
        willingToFillUGF: 'Yes',
        patientSource: '',
        insurance: '',
        promoVariantDocument: '',
        // Step 4: Additional Details
        utmSource: '',
        owner: '',
        notes: '',
    });

    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleClose = () => {
        setCurrentStep(1);
        setShowSuccess(false);
        setUploadedFile(null);
        setError(null);
        setFormData({
            fullName: '',
            age: '',
            dateOfBirth: '',
            gender: '',
            relationshipStatus: '',
            maritalStatus: '',
            mobile: '',
            alternateMobile: '',
            mobileNumberSameAsPhone: 'Yes',
            email: '',
            address: '',
            province: '',
            zipCode: '',
            state: '',
            city: '',
            uhid: '',
            patientType: '',
            willingToFillUGF: 'Yes',
            patientSource: '',
            insurance: '',
            promoVariantDocument: '',
            utmSource: '',
            owner: '',
            notes: '',
        });
        onClose();
    };

// Schema Definition
const patientFormSchema = z.object({
    fullName: z.string().min(1, "Full Name is required"),
    age: z.coerce.number().optional().refine(val => !val || !isNaN(val), "Age must be a number"),
    dateOfBirth: z.string().optional(),
    gender: z.enum(['Male', 'Female', 'Other', '']).optional(),
    relationshipStatus: z.string().optional(),
    maritalStatus: z.string().optional(),
    
    mobile: z.string().min(10, "Mobile number must be at least 10 digits"),
    alternateMobile: z.string().optional(),
    mobileNumberSameAsPhone: z.string().optional(),
    email: z.string().email("Invalid email address").optional().or(z.literal('')),
    address: z.string().optional(),
    province: z.string().optional(),
    zipCode: z.string().optional(),
    state: z.string().optional(),
    city: z.string().optional(),
    
    uhid: z.string().optional(),
    patientType: z.enum(['New', 'Returning', 'VIP', '']).optional(),
    willingToFillUGF: z.string().optional(),
    patientSource: z.enum(['Website', 'Referral', 'Walk-in', 'Phone', '']).optional(),
    insurance: z.string().optional(),
    promoVariantDocument: z.string().optional(),
    
    utmSource: z.string().optional(),
    owner: z.string().optional(),
    notes: z.string().optional(),
}).transform((data) => {
    // Transformers to match API Payload
    const names = data.fullName.trim().split(' ');
    const firstName = names[0] || 'Unknown';
    const lastName = names.slice(1).join(' ') || '.';

    const extraDetails = [
        data.relationshipStatus ? `Relationship: ${data.relationshipStatus}` : '',
        data.maritalStatus ? `Marital Status: ${data.maritalStatus}` : '',
        data.province ? `Province: ${data.province}` : '',
        data.zipCode ? `Zip Code: ${data.zipCode}` : '',
        data.uhid ? `UHID: ${data.uhid}` : '',
        data.willingToFillUGF ? `Willing to Fill UGF: ${data.willingToFillUGF}` : '',
        data.insurance ? `Insurance: ${data.insurance}` : '',
        data.owner ? `Owner: ${data.owner}` : '',
        data.notes
    ].filter(Boolean).join('\n');

    return {
        firstName,
        lastName,
        contactNumber: data.mobile,
        email: data.email || undefined,
        address: data.address || '',
        city: data.city || '',
        state: data.state || '',
        country: 'India',
        age: data.age,
        dob: data.dateOfBirth || undefined,
        gender: (data.gender === 'Other' || data.gender === 'Male' || data.gender === 'Female') ? data.gender : undefined,
        alternatePhoneNumber: data.alternateMobile || undefined,
        patientType: (data.patientType === 'New' || data.patientType === 'Returning' || data.patientType === 'VIP') ? data.patientType : undefined,
        leadSource: (data.patientSource === 'Website' || data.patientSource === 'Referral' || data.patientSource === 'Walk-in' || data.patientSource === 'Phone') ? data.patientSource : undefined,
        notes: extraDetails,
        utmSource: data.utmSource,
    };
});

    const calculateAge = (dob: string) => {
        if (!dob) return '';
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age.toString();
    };

    const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const dob = e.target.value;
        const age = calculateAge(dob);
        setFormData(prev => ({ ...prev, dateOfBirth: dob, age: age }));
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // Validation & Transformation
            const result = patientFormSchema.safeParse(formData);

            if (!result.success) {
                // Formatting Zod errors
                const errorMessages = result.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join(', ');
                throw new Error(`Validation Error: ${errorMessages}`);
            }

            const payload = result.data;

            console.log('Submitting payload:', payload);
            await api.leads.create(payload);
            
            setShowSuccess(true);
        } catch (err: any) {
            console.error('Error creating lead:', err);
            setError(err.message || 'Failed to create patient record. Please check the inputs.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    // Success Modal
    if (showSuccess) {
        // ... (no changes to success modal)
        return (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
                     <div className="flex flex-col items-center text-center">
                        {/* Animated Checkmark Circle... */}
                         <div className="relative mb-6 w-32 h-32 flex items-center justify-center">
                             {/* ... concentric wave rings ... */}
                            <div className="absolute inset-0 rounded-full bg-blue-500/30 animate-ping" style={{ animationDuration: '2s' }}></div>
                            <div className="absolute inset-0 rounded-full bg-blue-500/25 animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.2s' }}></div>
                            <div className="absolute inset-2 rounded-full bg-blue-400/40 animate-pulse" style={{ animationDuration: '2s' }}></div>
                            <div className="absolute inset-4 rounded-full bg-blue-400/35 animate-pulse" style={{ animationDuration: '2.2s', animationDelay: '0.3s' }}></div>
                            <div className="absolute inset-6 rounded-full bg-blue-300/50 animate-pulse" style={{ animationDuration: '2.4s' }}></div>

                            <div className="relative w-20 h-20 bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-2xl z-10">
                                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="text-white">
                                    <path
                                        d="M12 20L17 25L28 14"
                                        stroke="currentColor"
                                        strokeWidth="3.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="animate-[dash_0.6s_ease-in-out]"
                                        style={{
                                            strokeDasharray: 50,
                                            strokeDashoffset: 50,
                                            animation: 'dash 0.6s ease-in-out forwards'
                                        }}
                                    />
                                </svg>
                            </div>
                        </div>

                         <h3 className="text-2xl font-bold text-gray-900 mb-2">
                            Patient has been added successfully!
                        </h3>
                        <p className="text-sm text-gray-500 mb-6">
                            Click continue to finish process
                        </p>

                        <button
                            onClick={() => {
                                if (onSuccess) onSuccess();
                                handleClose();
                            }}
                            className="w-full px-6 py-3 bg-white border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                        >
                            Continue
                        </button>
                    </div>
                </div>
                 <style jsx>{`
                    @keyframes dash {
                        to {
                            stroke-dashoffset: 0;
                        }
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-hidden" onClick={(e) => e.target === e.currentTarget && handleClose()}>
            <div
                className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col"
                style={{
                    maxHeight: 'calc(100vh - 2rem)',
                }}
            >
                {/* Scrollable Content Wrapper */}
                <div className="overflow-y-auto overscroll-contain" style={{
                    WebkitOverflowScrolling: 'touch',
                    overscrollBehavior: 'contain'
                }}>
                    {/* Modal Header */}
                    <div className="flex items-center justify-between p-6 border-b border-gray-200">
                        <h3 className="text-xl font-semibold text-gray-900">Add New Patient</h3>
                        <button
                            onClick={handleClose}
                            className="p-1 hover:bg-gray-100 rounded transition-colors"
                        >
                            <CloseIcon />
                        </button>
                    </div>

                    {/* Step Indicator */}
                    <div className="px-6 pt-6">
                        <div className="flex items-center justify-between mb-6">
                             {[1, 2, 3, 4].map((step) => (
                                <React.Fragment key={step}>
                                    <div className="flex flex-col items-center">
                                         <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${currentStep === step
                                            ? 'bg-blue-600 text-white'
                                            : currentStep > step
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-200 text-gray-600'
                                            }`}>
                                            {step}
                                        </div>
                                    </div>
                                    {step < 4 && (
                                        <div className={`flex-1 h-1 mx-2 ${currentStep > step ? 'bg-blue-600' : 'bg-gray-200'
                                            }`} />
                                    )}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>

                    {/* Modal Body */}
                    <div className="px-6 pb-6">
                        {/* Step 1: Personal Details */}
                        {currentStep === 1 && (
                            <div>
                                <div className="mb-4">
                                    <p className="text-xs text-blue-600 font-medium mb-1">Step 1 of 4</p>
                                    <h4 className="text-lg font-semibold text-gray-900">Enter Patient's Personal Details</h4>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                        <input
                                            type="text"
                                            placeholder="Enter Patient's Full Name"
                                            value={formData.fullName}
                                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                                        <input
                                            type="text"
                                            placeholder="Enter Patient's Age"
                                            value={formData.age}
                                            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                                        <input
                                            type="date"
                                            value={formData.dateOfBirth}
                                            onChange={handleDobChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                                        <Dropdown
                                            options={[
                                                { value: 'Male', label: 'Male' },
                                                { value: 'Female', label: 'Female' },
                                                { value: 'Other', label: 'Other' }
                                            ]}
                                            value={formData.gender}
                                            onChange={(value) => setFormData({ ...formData, gender: value })}
                                            placeholder="Select Gender"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Relationship Status</label>
                                        <Dropdown
                                            options={[
                                                { value: 'Single', label: 'Single' },
                                                { value: 'In Relationship', label: 'In Relationship' },
                                                { value: 'Married', label: 'Married' }
                                            ]}
                                            value={formData.relationshipStatus}
                                            onChange={(value) => setFormData({ ...formData, relationshipStatus: value })}
                                            placeholder="Select Patient's Relationship Status"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Marital Status</label>
                                        <Dropdown
                                            options={[
                                                { value: 'Single', label: 'Single' },
                                                { value: 'Married', label: 'Married' },
                                                { value: 'Divorced', label: 'Divorced' },
                                                { value: 'Widowed', label: 'Widowed' }
                                            ]}
                                            value={formData.maritalStatus}
                                            onChange={(value) => setFormData({ ...formData, maritalStatus: value })}
                                            placeholder="Select Patient's Marital Status"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Contact & Address Details */}
                        {currentStep === 2 && (
                            <div>
                                <div className="mb-4">
                                    <p className="text-xs text-blue-600 font-medium mb-1">Step 2 of 4</p>
                                    <h4 className="text-lg font-semibold text-gray-900">Enter Patient's Contact & Address Details</h4>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Mobile No.</label>
                                        <input
                                            type="tel"
                                            placeholder="Enter Patient's Mobile No."
                                            value={formData.mobile}
                                            onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Alternate Mobile No.</label>
                                        <input
                                            type="tel"
                                            placeholder="Enter Patient's Alternate Mobile No."
                                            value={formData.alternateMobile}
                                            onChange={(e) => setFormData({ ...formData, alternateMobile: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number Same as Phone No?</label>
                                        <div className="flex gap-4">
                                            <label className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name="mobileNumberSameAsPhone"
                                                    value="Yes"
                                                    checked={formData.mobileNumberSameAsPhone === 'Yes'}
                                                    onChange={(e) => setFormData({ ...formData, mobileNumberSameAsPhone: e.target.value })}
                                                    className="text-blue-600"
                                                />
                                                <span className="text-sm text-gray-700">Yes</span>
                                            </label>
                                            <label className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name="mobileNumberSameAsPhone"
                                                    value="No"
                                                    checked={formData.mobileNumberSameAsPhone === 'No'}
                                                    onChange={(e) => setFormData({ ...formData, mobileNumberSameAsPhone: e.target.value })}
                                                    className="text-blue-600"
                                                />
                                                <span className="text-sm text-gray-700">No</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                        <input
                                            type="email"
                                            placeholder="Enter Patient's Email Address"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                        <input
                                            type="text"
                                            placeholder="Enter Patient's Address"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Province</label>
                                        <input
                                            type="text"
                                            placeholder="Enter Province"
                                            value={formData.province}
                                            onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Zip Code</label>
                                        <input
                                            type="text"
                                            placeholder="Enter Zip Code"
                                            value={formData.zipCode}
                                            onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                                        <Dropdown
                                            options={[
                                                { value: 'Delhi', label: 'Delhi' },
                                                { value: 'Maharashtra', label: 'Maharashtra' },
                                                { value: 'Karnataka', label: 'Karnataka' },
                                                { value: 'Tamil Nadu', label: 'Tamil Nadu' },
                                                { value: 'Uttar Pradesh', label: 'Uttar Pradesh' },
                                                { value: 'Gujarat', label: 'Gujarat' },
                                                { value: 'West Bengal', label: 'West Bengal' },
                                                { value: 'Rajasthan', label: 'Rajasthan' },
                                                { value: 'Punjab', label: 'Punjab' },
                                                { value: 'Haryana', label: 'Haryana' }
                                            ]}
                                            value={formData.state}
                                            onChange={(value) => setFormData({ ...formData, state: value })}
                                            placeholder="Select State"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                                        <Dropdown
                                            options={[
                                                { value: 'Mumbai', label: 'Mumbai' },
                                                { value: 'Delhi', label: 'Delhi' },
                                                { value: 'Bangalore', label: 'Bangalore' },
                                                { value: 'Hyderabad', label: 'Hyderabad' },
                                                { value: 'Chennai', label: 'Chennai' },
                                                { value: 'Kolkata', label: 'Kolkata' },
                                                { value: 'Pune', label: 'Pune' },
                                                { value: 'Ahmedabad', label: 'Ahmedabad' },
                                                { value: 'Jaipur', label: 'Jaipur' },
                                                { value: 'Lucknow', label: 'Lucknow' }
                                            ]}
                                            value={formData.city}
                                            onChange={(value) => setFormData({ ...formData, city: value })}
                                            placeholder="Select City"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Medical Details */}
                        {currentStep === 3 && (
                            <div>
                                <div className="mb-4">
                                    <p className="text-xs text-blue-600 font-medium mb-1">Step 3 of 4</p>
                                    <h4 className="text-lg font-semibold text-gray-900">Enter Medical Details</h4>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">UHID</label>
                                        <input
                                            type="text"
                                            placeholder="Enter Patient's UHID"
                                            value={formData.uhid}
                                            onChange={(e) => setFormData({ ...formData, uhid: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Patient Type</label>
                                        <Dropdown
                                            options={[
                                                { value: 'New', label: 'New' },
                                                { value: 'Returning', label: 'Returning' },
                                                { value: 'VIP', label: 'VIP' }
                                            ]}
                                            value={formData.patientType}
                                            onChange={(value) => setFormData({ ...formData, patientType: value })}
                                            placeholder="Select Patient Type"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Willing to Fill UGF?</label>
                                        <div className="flex gap-4">
                                            <label className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name="willingToFillUGF"
                                                    value="Yes"
                                                    checked={formData.willingToFillUGF === 'Yes'}
                                                    onChange={(e) => setFormData({ ...formData, willingToFillUGF: e.target.value })}
                                                    className="text-blue-600"
                                                />
                                                <span className="text-sm text-gray-700">Yes</span>
                                            </label>
                                            <label className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name="willingToFillUGF"
                                                    value="No"
                                                    checked={formData.willingToFillUGF === 'No'}
                                                    onChange={(e) => setFormData({ ...formData, willingToFillUGF: e.target.value })}
                                                    className="text-blue-600"
                                                />
                                                <span className="text-sm text-gray-700">No</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Patient Source</label>
                                        <Dropdown
                                            options={[
                                                { value: 'Website', label: 'Website' },
                                                { value: 'Referral', label: 'Referral' },
                                                { value: 'Walk-in', label: 'Walk-in' },
                                                { value: 'Phone', label: 'Phone' }
                                            ]}
                                            value={formData.patientSource}
                                            onChange={(value) => setFormData({ ...formData, patientSource: value })}
                                            placeholder="Select Patient Source"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Insurance</label>
                                        <Dropdown
                                            options={[
                                                { value: 'SCOR-INSURANCE', label: 'SCOR-INSURANCE' },
                                                { value: 'Private', label: 'Private Insurance' },
                                                { value: 'Government', label: 'Government Insurance' },
                                                { value: 'None', label: 'No Insurance' }
                                            ]}
                                            value={formData.insurance}
                                            onChange={(value) => setFormData({ ...formData, insurance: value })}
                                            placeholder="Select Insurance"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-sm font-medium text-gray-700 mb-2">Please Upload Document</p>

                                        {!uploadedFile ? (
                                            <div
                                                className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer ${isDragging
                                                    ? 'border-blue-500 bg-blue-50'
                                                    : 'border-gray-300 bg-gray-50 hover:border-blue-400'
                                                    }`}
                                                onDragOver={(e) => {
                                                    e.preventDefault();
                                                    setIsDragging(true);
                                                }}
                                                onDragLeave={(e) => {
                                                    e.preventDefault();
                                                    setIsDragging(false);
                                                }}
                                                onDrop={(e) => {
                                                    e.preventDefault();
                                                    setIsDragging(false);
                                                    const file = e.dataTransfer.files?.[0];
                                                    if (file) {
                                                        setUploadedFile(file);
                                                    }
                                                }}
                                            >
                                                <input
                                                    type="file"
                                                    id="document-upload"
                                                    className="hidden"
                                                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) {
                                                            setUploadedFile(file);
                                                        }
                                                    }}
                                                />
                                                <label htmlFor="document-upload" className="cursor-pointer">
                                                    <div className="flex flex-col items-center">
                                                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mb-3">
                                                            <path d="M24 32V16M24 16L18 22M24 16L30 22" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                            <path d="M38 32V38C38 39.1046 37.1046 40 36 40H12C10.8954 40 10 39.1046 10 38V32" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                            <circle cx="24" cy="24" r="20" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 4" />
                                                        </svg>
                                                        <p className="text-sm text-gray-600">
                                                            <span className="text-blue-600 font-medium">Choose a File</span> or Drag & Drop it here
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1">PDF, DOC, DOCX, JPG, PNG up to 10MB</p>
                                                    </div>
                                                </label>
                                            </div>
                                        ) : (
                                            <div className="border border-gray-300 rounded-lg p-4 bg-white">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                                <path d="M11.667 1.667H5c-.92 0-1.667.746-1.667 1.666v13.334c0 .92.746 1.666 1.667 1.666h10c.92 0 1.666-.746 1.666-1.666V6.667l-5-5z" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                                <path d="M11.667 1.667v5h5M13.333 10.833H6.667M13.333 14.167H6.667M8.333 7.5H6.667" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                            </svg>
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-medium text-gray-900 truncate">{uploadedFile.name}</p>
                                                            <p className="text-xs text-gray-500">{(uploadedFile.size / 1024).toFixed(2)} KB</p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => setUploadedFile(null)}
                                                        className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
                                                        type="button"
                                                    >
                                                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                            <path d="M12 4L4 12M4 4L12 12" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 4: Additional Details */}
                        {currentStep === 4 && (
                            <div>
                                <div className="mb-4">
                                    <p className="text-xs text-blue-600 font-medium mb-1">Step 4 of 4</p>
                                    <h4 className="text-lg font-semibold text-gray-900">Enter the Details Give Below</h4>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">UTM Source</label>
                                        <input
                                            type="text"
                                            placeholder="Enter UTM Source"
                                            value={formData.utmSource}
                                            onChange={(e) => setFormData({ ...formData, utmSource: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Owner</label>
                                        <Dropdown
                                            options={[
                                                { value: 'Manish Kumar', label: 'Manish Kumar' },
                                                { value: 'Admin', label: 'Admin' }
                                            ]}
                                            value={formData.owner}
                                            onChange={(value) => setFormData({ ...formData, owner: value })}
                                            placeholder="Select Owner"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                                        <textarea
                                            placeholder="Enter any additional notes"
                                            value={formData.notes}
                                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                            rows={4}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Modal Footer */}
                        <div className="flex gap-3 mt-6">
                            {currentStep > 1 && (
                                <button
                                    onClick={() => setCurrentStep(currentStep - 1)}
                                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Back
                                </button>
                            )}
                            <button
                                onClick={() => {
                                    if (currentStep < 4) {
                                        setCurrentStep(currentStep + 1);
                                    } else {
                                        handleSubmit();
                                    }
                                }}
                                className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                            >
                                {currentStep < 4 ? 'Continue' : 'Submit'}
                            </button>
                        </div>
                        {error && (
                            <div className="mt-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
