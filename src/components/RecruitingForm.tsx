import React, { useState, useEffect } from 'react';
import { JobApplication, ApplicationStatus, Company, Recruiter } from '@/src/types/models';

interface RecruitingFormProps {
    application?: JobApplication | null;
    onSubmit: (data: any) => void;
    onCancel: () => void;
}

export default function RecruitingForm({
                                           application,
                                           onSubmit,
                                           onCancel
                                       }: RecruitingFormProps) {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [recruiters, setRecruiters] = useState<Recruiter[]>([]);
    const [loading, setLoading] = useState(false);
    const [showNewCompany, setShowNewCompany] = useState(false);
    const [showNewRecruiter, setShowNewRecruiter] = useState(false);

    const [formData, setFormData] = useState({
        job_title: application?.job_title || '',
        job_description: application?.job_description || '',
        salary_range: application?.salary_range || '',
        application_date: application?.application_date
            ? new Date(application.application_date).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0],
        source: application?.source || '',
        has_cover_letter: application?.has_cover_letter || false,
        current_status: application?.current_status || ApplicationStatus.APPLIED,
        is_ghosted: application?.is_ghosted || false,
        ghosted_date: application?.ghosted_date
            ? new Date(application.ghosted_date).toISOString().split('T')[0]
            : '',
        priority: application?.priority || 'Medium',
        notes: application?.notes || '',
        job_url: application?.job_url || '',
        companyId: application?.companyId?.toString() || '',
        recruiterId: application?.recruiterId?.toString() || '',
        // New company fields
        newCompanyName: '',
        newCompanyWebsite: '',
        newCompanyIndustry: '',
        newCompanyLocation: '',
        newCompanySize: '',
        // New recruiter fields
        newRecruiterName: '',
        newRecruiterEmail: '',
        newRecruiterPhone: '',
        newRecruiterCompany: '',
    });

    useEffect(() => {
        fetchCompanies();
        fetchRecruiters();
    }, []);

    const fetchCompanies = async () => {
        try {
            const response = await fetch('/api/companies');
            if (response.ok) {
                const data = await response.json();
                setCompanies(data);
            }
        } catch (error) {
            console.error('Failed to fetch companies:', error);
        }
    };

    const fetchRecruiters = async () => {
        try {
            const response = await fetch('/api/recruiters');
            if (response.ok) {
                const data = await response.json();
                setRecruiters(data);
            }
        } catch (error) {
            console.error('Failed to fetch recruiters:', error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({
                ...prev,
                [name]: checked,
                // Auto-set ghosted_date when is_ghosted is checked
                ...(name === 'is_ghosted' && checked && {
                    ghosted_date: new Date().toISOString().split('T')[0]
                }),
                // Clear ghosted_date when is_ghosted is unchecked
                ...(name === 'is_ghosted' && !checked && { ghosted_date: '' })
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const createCompany = async () => {
        try {
            const response = await fetch('/api/companies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.newCompanyName,
                    website: formData.newCompanyWebsite,
                    industry: formData.newCompanyIndustry,
                    location: formData.newCompanyLocation,
                    size: formData.newCompanySize
                })
            });

            if (response.ok) {
                const newCompany = await response.json();
                setCompanies(prev => [...prev, newCompany]);
                setFormData(prev => ({
                    ...prev,
                    companyId: newCompany.company_id.toString(),
                    newCompanyName: '',
                    newCompanyWebsite: '',
                    newCompanyIndustry: '',
                    newCompanyLocation: '',
                    newCompanySize: ''
                }));
                setShowNewCompany(false);
            }
        } catch (error) {
            console.error('Failed to create company:', error);
        }
    };

    const createRecruiter = async () => {
        try {
            const response = await fetch('/api/recruiters', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.newRecruiterName,
                    email: formData.newRecruiterEmail,
                    phone: formData.newRecruiterPhone,
                    company: formData.newRecruiterCompany
                })
            });

            if (response.ok) {
                const newRecruiter = await response.json();
                setRecruiters(prev => [...prev, newRecruiter]);
                setFormData(prev => ({
                    ...prev,
                    recruiterId: newRecruiter.recruiter_id.toString(),
                    newRecruiterName: '',
                    newRecruiterEmail: '',
                    newRecruiterPhone: '',
                    newRecruiterCompany: ''
                }));
                setShowNewRecruiter(false);
            }
        } catch (error) {
            console.error('Failed to create recruiter:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const submitData = {
                job_title: formData.job_title,
                job_description: formData.job_description,
                salary_range: formData.salary_range,
                application_date: formData.application_date,
                source: formData.source,
                has_cover_letter: formData.has_cover_letter,
                current_status: formData.current_status,
                is_ghosted: formData.is_ghosted,
                ghosted_date: formData.is_ghosted && formData.ghosted_date ? formData.ghosted_date : null,
                priority: formData.priority,
                notes: formData.notes,
                job_url: formData.job_url,
                companyId: formData.companyId ? parseInt(formData.companyId) : null,
                recruiterId: formData.recruiterId ? parseInt(formData.recruiterId) : null,
            };

            await onSubmit(submitData);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                    {application ? 'Edit' : 'Create New'} Job Application
                </h3>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Basic Job Information */}
                    <div className="space-y-6">
                        <h4 className="text-md font-medium text-gray-900 border-b border-gray-200 pb-2">
                            Job Details
                        </h4>

                        <div>
                            <label htmlFor="job_title" className="block text-sm font-medium text-gray-700">
                                Job Title *
                            </label>
                            <input
                                type="text"
                                name="job_title"
                                id="job_title"
                                value={formData.job_title}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>

                        <div>
                            <label htmlFor="job_description" className="block text-sm font-medium text-gray-700">
                                Job Description
                            </label>
                            <textarea
                                name="job_description"
                                id="job_description"
                                rows={4}
                                value={formData.job_description}
                                onChange={handleChange}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>

                        <div>
                            <label htmlFor="salary_range" className="block text-sm font-medium text-gray-700">
                                Salary Range
                            </label>
                            <input
                                type="text"
                                name="salary_range"
                                id="salary_range"
                                value={formData.salary_range}
                                onChange={handleChange}
                                placeholder="e.g., $80,000 - $100,000"
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>

                        <div>
                            <label htmlFor="job_url" className="block text-sm font-medium text-gray-700">
                                Job URL
                            </label>
                            <input
                                type="url"
                                name="job_url"
                                id="job_url"
                                value={formData.job_url}
                                onChange={handleChange}
                                placeholder="https://..."
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>
                    </div>

                    {/* Application Information */}
                    <div className="space-y-6">
                        <h4 className="text-md font-medium text-gray-900 border-b border-gray-200 pb-2">
                            Application Info
                        </h4>

                        <div>
                            <label htmlFor="application_date" className="block text-sm font-medium text-gray-700">
                                Application Date *
                            </label>
                            <input
                                type="date"
                                name="application_date"
                                id="application_date"
                                value={formData.application_date}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>

                        <div>
                            <label htmlFor="source" className="block text-sm font-medium text-gray-700">
                                Application Source
                            </label>
                            <select
                                name="source"
                                id="source"
                                value={formData.source}
                                onChange={handleChange}
                                className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            >
                                <option value="">Select source...</option>
                                <option value="LinkedIn">LinkedIn</option>
                                <option value="Pracuj.pl">Pracuj.pl</option>
                                <option value="Company Website">Company Website</option>
                                <option value="Glassdoor">Glassdoor</option>
                                <option value="Referral">Referral</option>
                                <option value="Recruiter">Recruiter</option>
                                <option value="Job Fair">Job Fair</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
                                    Priority
                                </label>
                                <select
                                    name="priority"
                                    id="priority"
                                    value={formData.priority}
                                    onChange={handleChange}
                                    className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </select>
                            </div>

                            <div className="flex items-end">
                                <div className="flex items-center h-10">
                                    <input
                                        type="checkbox"
                                        name="has_cover_letter"
                                        id="has_cover_letter"
                                        checked={formData.has_cover_letter}
                                        onChange={handleChange}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    />
                                    <label htmlFor="has_cover_letter" className="ml-2 block text-sm text-gray-900">
                                        Has Cover Letter
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="current_status" className="block text-sm font-medium text-gray-700">
                                Current Status
                            </label>
                            <select
                                name="current_status"
                                id="current_status"
                                value={formData.current_status}
                                onChange={handleChange}
                                className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            >
                                {Object.values(ApplicationStatus).map(status => (
                                    <option key={status} value={status}>
                                        {status.replace('_', ' ')}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="is_ghosted"
                                    id="is_ghosted"
                                    checked={formData.is_ghosted}
                                    onChange={handleChange}
                                    className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                                />
                                <label htmlFor="is_ghosted" className="ml-2 block text-sm text-gray-900">
                                    Application was ghosted
                                </label>
                            </div>

                            {formData.is_ghosted && (
                                <div>
                                    <label htmlFor="ghosted_date" className="block text-sm font-medium text-gray-700">
                                        Ghosted Date
                                    </label>
                                    <input
                                        type="date"
                                        name="ghosted_date"
                                        id="ghosted_date"
                                        value={formData.ghosted_date}
                                        onChange={handleChange}
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Company Selection */}
                    <div className="space-y-4">
                        <h4 className="text-md font-medium text-gray-900 border-b border-gray-200 pb-2">
                            Company
                        </h4>

                        <div>
                            <label htmlFor="companyId" className="block text-sm font-medium text-gray-700">
                                Select Company
                            </label>
                            <div className="mt-1 flex">
                                <select
                                    name="companyId"
                                    id="companyId"
                                    value={formData.companyId}
                                    onChange={handleChange}
                                    className="flex-1 bg-white border border-gray-300 rounded-l-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                >
                                    <option value="">Select company...</option>
                                    {companies.map(company => (
                                        <option key={company.company_id} value={company.company_id}>
                                            {company.name}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => setShowNewCompany(!showNewCompany)}
                                    className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    {showNewCompany ? '−' : '+'}
                                </button>
                            </div>
                        </div>

                        {showNewCompany && (
                            <div className="bg-gray-50 p-4 rounded-md space-y-3">
                                <h5 className="text-sm font-medium text-gray-900">Add New Company</h5>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <input
                                        type="text"
                                        name="newCompanyName"
                                        placeholder="Company Name *"
                                        value={formData.newCompanyName}
                                        onChange={handleChange}
                                        required={showNewCompany}
                                        className="border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    />
                                    <input
                                        type="url"
                                        name="newCompanyWebsite"
                                        placeholder="Website"
                                        value={formData.newCompanyWebsite}
                                        onChange={handleChange}
                                        className="border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    />
                                    <input
                                        type="text"
                                        name="newCompanyIndustry"
                                        placeholder="Industry"
                                        value={formData.newCompanyIndustry}
                                        onChange={handleChange}
                                        className="border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    />
                                    <input
                                        type="text"
                                        name="newCompanyLocation"
                                        placeholder="Location"
                                        value={formData.newCompanyLocation}
                                        onChange={handleChange}
                                        className="border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    />
                                    <select
                                        name="newCompanySize"
                                        value={formData.newCompanySize}
                                        onChange={handleChange}
                                        className="bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    >
                                        <option value="">Company Size</option>
                                        <option value="1-10">1-10</option>
                                        <option value="11-50">11-50</option>
                                        <option value="51-200">51-200</option>
                                        <option value="201-500">201-500</option>
                                        <option value="500+">500+</option>
                                    </select>
                                </div>
                                <button
                                    type="button"
                                    onClick={createCompany}
                                    disabled={!formData.newCompanyName}
                                    className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Create Company
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Recruiter Selection */}
                    <div className="space-y-4">
                        <h4 className="text-md font-medium text-gray-900 border-b border-gray-200 pb-2">
                            Recruiter (Optional)
                        </h4>

                        <div>
                            <label htmlFor="recruiterId" className="block text-sm font-medium text-gray-700">
                                Select Recruiter
                            </label>
                            <div className="mt-1 flex">
                                <select
                                    name="recruiterId"
                                    id="recruiterId"
                                    value={formData.recruiterId}
                                    onChange={handleChange}
                                    className="flex-1 bg-white border border-gray-300 rounded-l-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                >
                                    <option value="">Select recruiter...</option>
                                    {recruiters.map(recruiter => (
                                        <option key={recruiter.recruiter_id} value={recruiter.recruiter_id}>
                                            {recruiter.name} ({recruiter.company || 'No company'})
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => setShowNewRecruiter(!showNewRecruiter)}
                                    className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    {showNewRecruiter ? '−' : '+'}
                                </button>
                            </div>
                        </div>

                        {showNewRecruiter && (
                            <div className="bg-gray-50 p-4 rounded-md space-y-3">
                                <h5 className="text-sm font-medium text-gray-900">Add New Recruiter</h5>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <input
                                        type="text"
                                        name="newRecruiterName"
                                        placeholder="Full Name *"
                                        value={formData.newRecruiterName}
                                        onChange={handleChange}
                                        required={showNewRecruiter}
                                        className="border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    />
                                    <input
                                        type="email"
                                        name="newRecruiterEmail"
                                        placeholder="Email *"
                                        value={formData.newRecruiterEmail}
                                        onChange={handleChange}
                                        required={showNewRecruiter}
                                        className="border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    />
                                    <input
                                        type="tel"
                                        name="newRecruiterPhone"
                                        placeholder="Phone"
                                        value={formData.newRecruiterPhone}
                                        onChange={handleChange}
                                        className="border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    />
                                    <input
                                        type="text"
                                        name="newRecruiterCompany"
                                        placeholder="Company"
                                        value={formData.newRecruiterCompany}
                                        onChange={handleChange}
                                        className="border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={createRecruiter}
                                    disabled={!formData.newRecruiterName || !formData.newRecruiterEmail}
                                    className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Create Recruiter
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Notes */}
                    <div className="lg:col-span-2">
                        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                            Notes
                        </label>
                        <textarea
                            name="notes"
                            id="notes"
                            rows={4}
                            value={formData.notes}
                            onChange={handleChange}
                            placeholder="Add any additional notes about this application..."
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        />
                    </div>
                </div>

                {/* Form Actions */}
                <div className="mt-8 flex justify-end space-x-3 pt-6 border-t border-gray-200">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Saving...' : (application ? 'Update' : 'Create')} Application
                    </button>
                </div>
            </form>
        </div>
    );
}