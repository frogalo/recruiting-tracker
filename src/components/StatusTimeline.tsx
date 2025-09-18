// src/components/StatusTimeline.tsx
import React from 'react';
import {
    CheckCircleIcon,
    ClockIcon,
    XCircleIcon,
    ExclamationTriangleIcon,
    BriefcaseIcon
} from '@heroicons/react/24/outline';

// Create a simple formatDate function or import from your utils
const formatDate = (dateString: string) => {
    try {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return dateString;
    }
};

interface StatusTimelineProps {
    statusHistory: Array<{
        from_status: string | null;
        to_status: string;
        changed_date: string;
        automated: boolean;
        notes: string | null;
    }>;
}

export const StatusTimeline: React.FC<StatusTimelineProps> = ({ statusHistory }) => {
    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'APPLIED':
                return <BriefcaseIcon className="h-4 w-4" />;
            case 'OFFER_ACCEPTED':
                return <CheckCircleIcon className="h-4 w-4" />;
            case 'REJECTED':
            case 'OFFER_DECLINED':
                return <XCircleIcon className="h-4 w-4" />;
            case 'GHOSTED':
            case 'NO_RESPONSE':
                return <ExclamationTriangleIcon className="h-4 w-4" />;
            default:
                return <ClockIcon className="h-4 w-4" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'APPLIED':
                return 'text-blue-600 bg-blue-100';
            case 'UNDER_REVIEW':
            case 'PHONE_SCREEN':
            case 'FIRST_INTERVIEW':
            case 'SECOND_INTERVIEW':
                return 'text-yellow-600 bg-yellow-100';
            case 'TECHNICAL_INTERVIEW':
            case 'REFERENCE_CHECK':
                return 'text-orange-600 bg-orange-100';
            case 'OFFER_RECEIVED':
                return 'text-purple-600 bg-purple-100';
            case 'OFFER_ACCEPTED':
                return 'text-green-600 bg-green-100';
            case 'REJECTED':
            case 'OFFER_DECLINED':
            case 'WITHDRAWN':
                return 'text-red-600 bg-red-100';
            case 'GHOSTED':
            case 'NO_RESPONSE':
                return 'text-gray-600 bg-gray-100';
            default:
                return 'text-gray-600 bg-gray-100';
        }
    };

    const formatStatus = (status: string) => {
        return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    };

    if (!statusHistory?.length) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="text-lg font-medium text-gray-900 mb-3">Status History</h4>
                <p className="text-gray-500">No status history available</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Status History</h4>
            <div className="space-y-4">
                {statusHistory.map((entry, index) => (
                    <div key={index} className="flex items-start space-x-3">
                        <div className={`flex-shrink-0 p-2 rounded-full ${getStatusColor(entry.to_status)}`}>
                            {getStatusIcon(entry.to_status)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-gray-900">
                                    {formatStatus(entry.to_status)}
                                    {entry.automated && (
                                        <span className="ml-2 text-xs text-gray-500">(Auto)</span>
                                    )}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {formatDate(entry.changed_date)}
                                </p>
                            </div>
                            {entry.notes && (
                                <p className="text-xs text-gray-600 mt-1">{entry.notes}</p>
                            )}
                            {entry.from_status && (
                                <p className="text-xs text-gray-500 mt-1">
                                    From: {formatStatus(entry.from_status)}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StatusTimeline;