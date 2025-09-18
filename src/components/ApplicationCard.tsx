import React, {JSX} from 'react';
import {ApplicationWithHistory, ApplicationStatus} from '@/src/types/models';
import {TrashIcon, EyeIcon, PencilIcon, CalendarIcon, BuildingOfficeIcon, ClockIcon} from '@heroicons/react/24/outline';

interface ApplicationCardProps {
    application: ApplicationWithHistory;
    onViewDetails: (application: ApplicationWithHistory) => void;
    onEdit: (application: ApplicationWithHistory) => void;
    onRemove: (applicationId: number) => void;
}

const getStatusColors = (status: string, isGhosted: boolean = false) => {
    if (isGhosted) {
        return {
            badge: 'bg-gradient-to-r from-gray-400 to-gray-500',
            bg: 'bg-gray-50',
            border: 'border-gray-200',
            text: 'text-gray-600',
            icon: '👻',
            category: 'ghosted' as const
        };
    }

    switch (status) {
        case ApplicationStatus.APPLIED:
            return {
                badge: 'bg-gradient-to-r from-blue-500 to-blue-600',
                bg: 'bg-blue-50',
                border: 'border-blue-200',
                text: 'text-blue-700',
                icon: '📋',
                category: 'initial' as const
            };

        case ApplicationStatus.UNDER_REVIEW:
            return {
                badge: 'bg-gradient-to-r from-yellow-500 to-orange-500',
                bg: 'bg-yellow-50',
                border: 'border-yellow-200',
                text: 'text-yellow-700',
                icon: '🔍',
                category: 'review' as const
            };

        case ApplicationStatus.PHONE_SCREEN:
            return {
                badge: 'bg-gradient-to-r from-orange-500 to-amber-500',
                bg: 'bg-orange-50',
                border: 'border-orange-200',
                text: 'text-orange-700',
                icon: '📞',
                category: 'screening' as const
            };

        case ApplicationStatus.CODING_TEST:
            return {
                badge: 'bg-gradient-to-r from-cyan-500 to-blue-500',
                bg: 'bg-cyan-50',
                border: 'border-cyan-200',
                text: 'text-cyan-700',
                icon: '💻',
                category: 'assessment' as const
            };

        case ApplicationStatus.FIRST_INTERVIEW:
            return {
                badge: 'bg-gradient-to-r from-purple-500 to-indigo-500',
                bg: 'bg-purple-50',
                border: 'border-purple-200',
                text: 'text-purple-700',
                icon: '🗣️',
                category: 'interview' as const
            };

        case ApplicationStatus.SECOND_INTERVIEW:
            return {
                badge: 'bg-gradient-to-r from-indigo-500 to-purple-600',
                bg: 'bg-indigo-50',
                border: 'border-indigo-200',
                text: 'text-indigo-700',
                icon: '👥',
                category: 'interview' as const
            };

        case ApplicationStatus.TECHNICAL_INTERVIEW:
            return {
                badge: 'bg-gradient-to-r from-violet-500 to-purple-600',
                bg: 'bg-violet-50',
                border: 'border-violet-200',
                text: 'text-violet-700',
                icon: '🎯',
                category: 'interview' as const
            };

        case ApplicationStatus.REFERENCE_CHECK:
            return {
                badge: 'bg-gradient-to-r from-teal-500 to-green-500',
                bg: 'bg-teal-50',
                border: 'border-teal-200',
                text: 'text-teal-700',
                icon: '✅',
                category: 'final_stage' as const
            };

        case ApplicationStatus.OFFER_RECEIVED:
            return {
                badge: 'bg-gradient-to-r from-green-500 to-emerald-500',
                bg: 'bg-green-50',
                border: 'border-green-200',
                text: 'text-green-700',
                icon: '🎉',
                category: 'offer' as const
            };

        case ApplicationStatus.OFFER_ACCEPTED:
            return {
                badge: 'bg-gradient-to-r from-emerald-500 to-green-600',
                bg: 'bg-emerald-50',
                border: 'border-emerald-200',
                text: 'text-emerald-700',
                icon: '✨',
                category: 'success' as const
            };

        case ApplicationStatus.OFFER_DECLINED:
            return {
                badge: 'bg-gradient-to-r from-pink-500 to-rose-500',
                bg: 'bg-pink-50',
                border: 'border-pink-200',
                text: 'text-pink-700',
                icon: '👎',
                category: 'declined' as const
            };

        case ApplicationStatus.REJECTED:
            return {
                badge: 'bg-gradient-to-r from-red-500 to-red-600',
                bg: 'bg-red-50',
                border: 'border-red-200',
                text: 'text-red-700',
                icon: '❌',
                category: 'rejected' as const
            };

        case ApplicationStatus.WITHDRAWN:
            return {
                badge: 'bg-gradient-to-r from-orange-600 to-red-500',
                bg: 'bg-orange-50',
                border: 'border-orange-300',
                text: 'text-orange-700',
                icon: '🚫',
                category: 'withdrawn' as const
            };

        case ApplicationStatus.GHOSTED:
            return {
                badge: 'bg-gradient-to-r from-slate-500 to-gray-600',
                bg: 'bg-slate-50',
                border: 'border-slate-200',
                text: 'text-slate-600',
                icon: '👻',
                category: 'ghosted' as const
            };

        case ApplicationStatus.NO_RESPONSE:
            return {
                badge: 'bg-gradient-to-r from-gray-500 to-slate-500',
                bg: 'bg-gray-50',
                border: 'border-gray-300',
                text: 'text-gray-600',
                icon: '📭',
                category: 'no_response' as const
            };

        default:
            return {
                badge: 'bg-gradient-to-r from-gray-400 to-gray-500',
                bg: 'bg-gray-50',
                border: 'border-gray-200',
                text: 'text-gray-700',
                icon: '📄',
                category: 'unknown' as const
            };
    }
};

export const ApplicationCard: React.FC<ApplicationCardProps> = ({
                                                                    application,
                                                                    onViewDetails,
                                                                    onEdit,
                                                                    onRemove
                                                                }) => {
    const formatStatusDisplay = (status: string): string => {
        return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    };

    const companyName = application.company?.name || 'Unknown Company';
    const jobTitle = application.position_title || application.job_title || 'Position';

    const colors = getStatusColors(application.current_status, application.is_ghosted);

    const daysSince = Math.floor((Date.now() - new Date(application.application_date).getTime()) / (1000 * 60 * 60 * 24));

    const getUrgencyIndicator = (): JSX.Element | null => {
        const interviewStatuses = [
            ApplicationStatus.PHONE_SCREEN,
            ApplicationStatus.FIRST_INTERVIEW,
            ApplicationStatus.SECOND_INTERVIEW,
            ApplicationStatus.TECHNICAL_INTERVIEW
        ];

        if (interviewStatuses.includes(application.current_status as ApplicationStatus)) {
            return (
                <div className="flex items-center mt-1">
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse mr-2"></div>
                    <span className="text-xs text-orange-600 font-medium">Interview Stage</span>
                </div>
            );
        }

        if (application.current_status === ApplicationStatus.OFFER_RECEIVED) {
            return (
                <div className="flex items-center mt-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2"></div>
                    <span className="text-xs text-green-600 font-medium">Action Required</span>
                </div>
            );
        }

        return null;
    };

    return (
        <div
            className={`bg-white rounded-2xl shadow-lg border-2 ${colors.border} hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 overflow-hidden group`}>
            {/* Enhanced status bar with pattern */}
            <div className="relative">
                <div className={`h-2 ${colors.badge}`}></div>
                {colors.category === 'success' && (
                    <div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse"></div>
                )}
            </div>

            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                            <BuildingOfficeIcon className="h-5 w-5 text-gray-400 flex-shrink-0"/>
                            <h3 className="text-lg font-bold text-gray-900 truncate">
                                {companyName}
                            </h3>
                        </div>
                        <h4 className="text-base font-semibold text-gray-700 mb-2 leading-tight">
                            {jobTitle}
                        </h4>
                        <div className="flex items-center text-sm text-gray-500">
                            <CalendarIcon className="h-4 w-4 mr-1"/>
                            <span>Applied {daysSince === 0 ? 'today' : `${daysSince} days ago`}</span>
                        </div>
                        {getUrgencyIndicator()}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                        <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${colors.badge} shadow-md flex items-center gap-1`}>
                            <span>{colors.icon}</span>
                            {application.is_ghosted ? 'Ghosted' : formatStatusDisplay(application.current_status)}
                        </span>

                        <div className="flex flex-col items-end gap-1">
                            {application.has_cover_letter && (
                                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                                    📄 Cover Letter
                                </span>
                            )}
                            {[ApplicationStatus.OFFER_RECEIVED, ApplicationStatus.TECHNICAL_INTERVIEW, ApplicationStatus.REFERENCE_CHECK].includes(application.current_status as ApplicationStatus) && (
                                <span
                                    className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold animate-pulse">
                                    🔥 High Priority
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className={`rounded-lg ${colors.bg} p-4 mb-4 border border-opacity-20 ${colors.border}`}>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center">
                            <ClockIcon className="h-4 w-4 mr-2 text-gray-500"/>
                            <div>
                                <span className="text-gray-600 block">Applied on</span>
                                <span className="font-semibold text-gray-900">
                                    {new Date(application.application_date).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                    })}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center">
                            <svg className="h-4 w-4 mr-2 text-gray-500" fill="none" stroke="currentColor"
                                 viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                            </svg>
                            <div>
                                <span className="text-gray-600 block">Progress</span>
                                <span
                                    className="font-semibold text-gray-900">{getProgressPercentage(application.current_status)}%</span>
                            </div>
                        </div>
                    </div>
                </div>

                {application.statusHistory && application.statusHistory.length > 0 && (
                    <div
                        className="mb-4 p-3 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="flex items-center mb-1">
                            <svg className="h-4 w-4 mr-2 text-blue-500" fill="none" stroke="currentColor"
                                 viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M13 10V3L4 14h7v7l9-11h-7z"/>
                            </svg>
                            <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                                Recent Activity
                            </span>
                        </div>
                        <div className="text-sm">
                            <span className="font-medium text-gray-900">
                                {formatStatusDisplay(application.statusHistory[0].to_status)}
                            </span>
                            <span className="text-gray-500 text-xs ml-2">
                                • {new Date(application.statusHistory[0].changed_date).toLocaleDateString()}
                            </span>
                            {application.statusHistory[0].notes && (
                                <div className="text-xs text-gray-600 mt-1 italic">
                                    &#34;{application.statusHistory[0].notes}&#34;
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="flex gap-2 pt-4 border-t border-gray-100">
                    <button
                        onClick={() => onViewDetails(application)}
                        className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 text-sm font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transform hover:scale-105"
                    >
                        <EyeIcon className="h-4 w-4"/>
                        View Details
                    </button>

                    <button
                        onClick={() => onEdit(application)}
                        className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-all duration-200 text-sm font-medium flex items-center justify-center gap-2 transform hover:scale-105"
                    >
                        <PencilIcon className="h-4 w-4"/>
                        Edit
                    </button>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Are you sure you want to remove the application for ${companyName} - ${jobTitle}?`)) {
                                onRemove(application.application_id);
                            }
                        }}
                        className="bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 hover:text-red-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 transform hover:scale-105"
                        title="Remove Application"
                    >
                        <TrashIcon className="h-4 w-4"/>
                    </button>
                </div>

                {/* Enhanced progress indicator */}
                {shouldShowProgress(application.current_status) && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                            <span className="flex items-center gap-1">
                                <span>Application Journey</span>
                                {getProgressCategory(application.current_status) && (
                                    <span className="bg-gray-200 px-2 py-1 rounded-full text-xs">
                                        {getProgressCategory(application.current_status)}
                                    </span>
                                )}
                            </span>
                            <span className="font-semibold">{getProgressPercentage(application.current_status)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 relative overflow-hidden">
                            <div
                                className={`h-3 rounded-full transition-all duration-500 ease-out ${colors.badge} relative`}
                                style={{width: `${getProgressPercentage(application.current_status)}%`}}
                            >
                                <div
                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20 animate-pulse"></div>
                            </div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                            <span>Applied</span>
                            <span>Hired</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const getProgressPercentage = (status: string): number => {
    switch (status) {
        case ApplicationStatus.APPLIED:
            return 10;
        case ApplicationStatus.UNDER_REVIEW:
            return 20;
        case ApplicationStatus.PHONE_SCREEN:
            return 30;
        case ApplicationStatus.CODING_TEST:
            return 40;
        case ApplicationStatus.FIRST_INTERVIEW:
            return 50;
        case ApplicationStatus.SECOND_INTERVIEW:
            return 65;
        case ApplicationStatus.TECHNICAL_INTERVIEW:
            return 80;
        case ApplicationStatus.REFERENCE_CHECK:
            return 90;
        case ApplicationStatus.OFFER_RECEIVED:
            return 95;
        case ApplicationStatus.OFFER_ACCEPTED:
            return 100;
        case ApplicationStatus.OFFER_DECLINED:
            return 100;
        case ApplicationStatus.REJECTED:
            return 0;
        case ApplicationStatus.WITHDRAWN:
            return 0;
        case ApplicationStatus.GHOSTED:
            return 0;
        case ApplicationStatus.NO_RESPONSE:
            return 5;
        default:
            return 0;
    }
};

const shouldShowProgress = (status: string): boolean => {
    const noProgressStatuses = [
        ApplicationStatus.REJECTED,
        ApplicationStatus.WITHDRAWN,
        ApplicationStatus.GHOSTED
    ];
    return !noProgressStatuses.includes(status as ApplicationStatus);
};

const getProgressCategory = (status: string): string => {
    switch (status) {
        case ApplicationStatus.APPLIED:
        case ApplicationStatus.UNDER_REVIEW:
            return 'Initial';
        case ApplicationStatus.PHONE_SCREEN:
        case ApplicationStatus.CODING_TEST:
            return 'Screening';
        case ApplicationStatus.FIRST_INTERVIEW:
        case ApplicationStatus.SECOND_INTERVIEW:
        case ApplicationStatus.TECHNICAL_INTERVIEW:
            return 'Interview';
        case ApplicationStatus.REFERENCE_CHECK:
        case ApplicationStatus.OFFER_RECEIVED:
            return 'Final';
        case ApplicationStatus.OFFER_ACCEPTED:
            return 'Success';
        default:
            return '';
    }
};

export default ApplicationCard;