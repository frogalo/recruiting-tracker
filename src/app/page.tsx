// JobApplicationsPage.tsx - Fixed component
"use client";

import {useState, useEffect} from 'react';
import {ApplicationWithHistory, ApplicationStatus, JobApplication, RecruitingFormInput} from '@/src/types/models';
import RecruitingForm from '@/src/components/RecruitingForm';
import {ApplicationCard} from '@/src/components/ApplicationCard';
// import {SankeyChart} from '@/src/components/SankeyChart';
import {StatusTimeline} from '@/src/components/StatusTimeline';
import {ApplicationDetails} from "@/src/components/ApplicationDetails";

const getStatusColor = (status: string, isGhosted: boolean = false) => {
    if (isGhosted) {
        return {
            bg: 'bg-gray-100',
            text: 'text-gray-600',
            border: 'border-gray-200',
            badge: 'bg-gray-500 text-white'
        };
    }

    switch (status) {
        case ApplicationStatus.APPLIED:
            return {
                bg: 'bg-blue-50',
                text: 'text-blue-700',
                border: 'border-blue-200',
                badge: 'bg-blue-500 text-white'
            };
        case ApplicationStatus.UNDER_REVIEW:
            return {
                bg: 'bg-yellow-50',
                text: 'text-yellow-700',
                border: 'border-yellow-200',
                badge: 'bg-yellow-500 text-white'
            };
        case ApplicationStatus.SECOND_INTERVIEW:
            return {
                bg: 'bg-pink-50',
                text: 'text-orange-700',
                border: 'border-yellow-200',
                badge: 'bg-yellow-500 text-white'
            };
        case ApplicationStatus.OFFER_RECEIVED:
            return {
                bg: 'bg-green-50',
                text: 'text-green-700',
                border: 'border-green-200',
                badge: 'bg-green-500 text-white'
            };
        case ApplicationStatus.REJECTED:
            return {
                bg: 'bg-red-50',
                text: 'text-red-700',
                border: 'border-red-200',
                badge: 'bg-red-500 text-white'
            };
        case ApplicationStatus.WITHDRAWN:
            return {
                bg: 'bg-orange-50',
                text: 'text-orange-700',
                border: 'border-orange-200',
                badge: 'bg-orange-500 text-white'
            };
        default:
            return {
                bg: 'bg-gray-50',
                text: 'text-gray-700',
                border: 'border-gray-200',
                badge: 'bg-gray-500 text-white'
            };
    }
};

export default function JobApplicationsPage() {
    const [applications, setApplications] = useState<ApplicationWithHistory[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<string>('all');
    const [showForm, setShowForm] = useState(false);
    const [editingApplication, setEditingApplication] = useState<ApplicationWithHistory | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedApplication, setSelectedApplication] = useState<ApplicationWithHistory | null>(null);

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch('/api/applications');

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (Array.isArray(data)) {
                setApplications(data);
            } else if (data && Array.isArray(data.data)) {
                setApplications(data.data);
            } else {
                console.error('Invalid data format:', data);
                setError('Invalid data format received from server');
                setApplications([]);
            }

        } catch (error) {
            console.error('Failed to fetch applications:', error);
            setError(error instanceof Error ? error.message : 'Failed to fetch applications');
            setApplications([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateApplication = () => {
        setEditingApplication(null);
        setShowForm(true);
    };

    const handleEditApplication = (application: ApplicationWithHistory) => {
        setEditingApplication(application);
        setShowForm(true);
    };

    const handleViewDetails = (application: ApplicationWithHistory) => {
        setSelectedApplication(application);
    };
    const convertToJobApplication = (app: ApplicationWithHistory): JobApplication => {
        return {
            application_id: app.application_id,
            companyId: app.companyId || undefined,
            job_title: app.job_title,
            job_description: app.job_description,
            salary_range: app.salary_range || undefined,
            application_date: new Date(app.application_date),
            source: app.source || undefined,
            has_cover_letter: app.has_cover_letter,
            recruiterId: app.recruiterId,
            current_status: app.current_status,
            is_ghosted: app.is_ghosted,
            ghosted_date: app.ghosted_date ? new Date(app.ghosted_date) : undefined,
            notes: app.notes || undefined,
            job_url: app.job_url || undefined,
            priority: app.priority,
            createdAt: app.createdAt ? new Date(app.createdAt) : new Date(),
            updatedAt: app.updatedAt ? new Date(app.updatedAt) : new Date(),
        };
    };
    const handleFormSubmit = async (data: RecruitingFormInput) => {
        //        setIsSubmitting(true);
        try {
            const url = editingApplication
                ? `/api/applications/${editingApplication.application_id}`
                : '/api/applications';

            const method = editingApplication ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error(`Failed to ${editingApplication ? 'update' : 'create'} application`);
            }

            await fetchApplications();

            setShowForm(false);
            setEditingApplication(null);
        } catch (error) {
            console.error('Error submitting form:', error);
            alert(`Failed to ${editingApplication ? 'update' : 'create'} application`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFormCancel = () => {
        setShowForm(false);
        setEditingApplication(null);
        setSelectedApplication(null);
    };

    const handleDeleteApplication = async (applicationId: number) => {
        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/applications/${applicationId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error(`Failed to delete application`);
            }

            await fetchApplications();
        } catch (error) {
            console.error('Error deleting application:', error);
            alert('Failed to delete application');
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredApplications = applications.filter(app => {
        if (!app) return false;

        if (app.is_ghosted) {
            return filter === 'all' || filter === 'ghosted';
        }

        if (filter === 'all') return true;
        if (filter === 'ghosted') return false;
        if (filter === 'active') {
            return !['REJECTED', 'WITHDRAWN', 'OFFER_DECLINED', 'GHOSTED'].includes(app.current_status);
        }
        return app.current_status === filter;
    });

    const handleRetry = () => {
        fetchApplications();
    };

    if (showForm || isSubmitting) {
        return (
            <div className="min-h-screen w-full">
                <div className="w-full max-w-none px-4 py-8">
                    {isSubmitting ? (
                        <div className="flex justify-center items-center min-h-screen">
                            <div className="rounded-2xl shadow-2xl p-8 flex flex-col items-center">
                                <div
                                    className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                                <p className="text-lg text-gray-700 font-medium">Processing your request...</p>
                            </div>
                        </div>
                    ) : (
                        <div className="w-full max-w-none">
                            <RecruitingForm
                                application={editingApplication ? convertToJobApplication(editingApplication) : null}
                                onSubmit={handleFormSubmit}
                                onCancel={handleFormCancel}
                            />
                        </div>
                    )}
                </div>
            </div>
        );
    }

    if (selectedApplication) {
        return (
            <ApplicationDetails
                application={selectedApplication}
                onClose={handleFormCancel}
                getStatusColor={getStatusColor}
            />
        );
    }

    if (loading) {
        return (
            <div
                className="min-h-screen w-full bg-gradient-to-br flex justify-center items-center">
                <div className=" rounded-2xl shadow-2xl p-8 flex flex-col items-center">
                    <div
                        className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                    <p className="text-lg text-white font-medium">Loading your applications...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div
                className="min-h-screen w-full bg-gradient-to-br from-red-50 via-pink-50 to-rose-100 flex justify-center items-center">
                <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-md">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h3>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={handleRetry}
                        className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const totalApplications = applications.length;
    const activeApplications = applications.filter(app =>
        !app.is_ghosted && !['REJECTED', 'WITHDRAWN', 'OFFER_DECLINED', 'GHOSTED'].includes(app.current_status)
    ).length;
    const offerApplications = applications.filter(app =>
        app.current_status === ApplicationStatus.OFFER_RECEIVED && !app.is_ghosted
    ).length;
    const ghostedApplications = applications.filter(app => app.is_ghosted).length;

    return (
        <div className="min-h-screen w-full bg-gradient-to-br">
            <div className="w-full max-w-none px-4 py-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-5xl font-bold text-white bg-clip-text">
                            Job Applications
                        </h1>
                    </div>
                    <button
                        onClick={handleCreateApplication}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg flex items-center font-semibold"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20"
                             fill="currentColor">
                            <path fillRule="evenodd"
                                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                  clipRule="evenodd"/>
                        </svg>
                        Add Application
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div
                        className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 transform hover:scale-105 transition-all duration-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-3xl font-bold text-gray-900">{totalApplications}</div>
                                <div className="text-sm text-gray-500 font-medium">Total Applications</div>
                            </div>
                            <div
                                className="w-12 h-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div
                        className="bg-white rounded-xl shadow-lg border border-blue-100 p-6 transform hover:scale-105 transition-all duration-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-3xl font-bold text-blue-600">{activeApplications}</div>
                                <div className="text-sm text-gray-500 font-medium">Active</div>
                            </div>
                            <div
                                className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M13 10V3L4 14h7v7l9-11h-7z"/>
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div
                        className="bg-white rounded-xl shadow-lg border border-green-100 p-6 transform hover:scale-105 transition-all duration-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-3xl font-bold text-green-600">{offerApplications}</div>
                                <div className="text-sm text-gray-500 font-medium">Offers Received</div>
                            </div>
                            <div
                                className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div
                        className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 transform hover:scale-105 transition-all duration-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-3xl font-bold text-gray-500">{ghostedApplications}</div>
                                <div className="text-sm text-gray-500 font-medium">Ghosted</div>
                            </div>
                            <div
                                className="w-12 h-12 bg-gradient-to-r from-gray-400 to-gray-500 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Enhanced Filter Tabs */}
                <div className="bg-white rounded-xl shadow-lg p-2 mb-8 overflow-x-auto">
                    <div className="flex space-x-1">
                        {[
                            {key: 'all', label: 'All', color: 'text-gray-700'},
                            {key: 'active', label: 'Active', color: 'text-blue-600'},
                            {key: ApplicationStatus.APPLIED, label: 'Applied', color: 'text-blue-600'},
                            {key: ApplicationStatus.UNDER_REVIEW, label: 'Under Review', color: 'text-yellow-600'},
                            {key: ApplicationStatus.OFFER_RECEIVED, label: 'Offers', color: 'text-green-600'},
                            {key: 'ghosted', label: 'Ghosted', color: 'text-gray-500'}
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setFilter(tab.key)}
                                className={`px-6 py-3 rounded-lg transition-all duration-200 whitespace-nowrap font-medium ${
                                    filter === tab.key
                                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md transform scale-105'
                                        : `${tab.color} hover:bg-gray-50`
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Enhanced Applications Grid */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredApplications.map((application) => {
                        const colors = getStatusColor(application.current_status, application.is_ghosted);
                        return (
                            <div key={application.application_id}
                                 className={`bg-white rounded-xl shadow-lg border-2 ${colors.border} hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200`}>
                                <ApplicationCard
                                    application={application}
                                    onViewDetails={handleViewDetails}
                                    onEdit={handleEditApplication}
                                    onRemove={handleDeleteApplication}
                                />
                            </div>
                        );
                    })}
                </div>

                {filteredApplications.length === 0 && (
                    <div className="text-center py-16">
                        <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor"
                                 viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                            </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">
                            {applications.length === 0 ? 'No applications yet' : 'No matching applications'}
                        </h3>
                        <p className="text-red-50 mb-8 mx-auto">
                            {applications.length === 0
                                ? 'Start tracking your job applications to see your progress and stay organized'
                                : 'Try adjusting your filters or add a new application to get started'
                            }
                        </p>
                        {applications.length === 0 && (
                            <button
                                onClick={handleCreateApplication}
                                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg flex items-center mx-auto font-semibold"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20"
                                     fill="currentColor">
                                    <path fillRule="evenodd"
                                          d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                          clipRule="evenodd"/>
                                </svg>
                                Add Your First Application
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}