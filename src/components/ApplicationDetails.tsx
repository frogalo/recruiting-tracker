import { ApplicationWithHistory, ApplicationStatus } from '@/src/types/models';
import { StatusTimeline } from '@/src/components/StatusTimeline';
import { useState } from 'react';

interface ApplicationDetailsProps {
    application: ApplicationWithHistory;
    onClose: () => void;
    getStatusColor: (status: string, isGhosted?: boolean) => { bg: string; text: string; border: string; badge: string };
}

export const ApplicationDetails = ({ application, onClose, getStatusColor }: ApplicationDetailsProps) => {
    const [showNotes, setShowNotes] = useState(false);
    const statusColors = getStatusColor(application.current_status, application.is_ghosted);

    const priorityConfig = {
        HIGH: { color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', icon: '🔥' },
        MEDIUM: { color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', icon: '⚡' },
        LOW: { color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', icon: '📌' }
    };

    const priority = priorityConfig[application.priority?.toUpperCase() as keyof typeof priorityConfig] || priorityConfig.MEDIUM;

    return (
        <div className="min-h-screen w-full relative overflow-hidden">
            {/* Floating background elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-4 -left-4 w-72 h-72 bg-gradient-to-r from-purple-400/10 to-pink-400/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute top-1/2 -right-4 w-96 h-96 bg-gradient-to-r from-blue-400/10 to-cyan-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
                <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-gradient-to-r from-green-400/10 to-emerald-400/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
            </div>

            <div className="relative z-10 w-full max-w-none px-6 py-8">
                {/* Header with floating close button */}
                <div className="flex justify-between items-center mb-12">
                    <div className="relative">
                        <h1 className="text-6xl font-black bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent mb-2">
                            Application
                        </h1>
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                            <p className="text-gray-300 text-lg font-medium">Deep dive into your application journey</p>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse delay-500"></div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="group relative bg-white/10 backdrop-blur-xl text-white px-8 py-4 rounded-2xl hover:bg-white/20 transition-all duration-300 shadow-2xl border border-white/20 flex items-center overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-blue-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <svg className="w-6 h-6 mr-3 relative z-10 group-hover:-translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                        </svg>
                        <span className="relative z-10 font-semibold">Back to Applications</span>
                    </button>
                </div>

                {/* Main application card with glassmorphism */}
                <div className={`bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 ${statusColors.border} p-10 mb-8 relative overflow-hidden`}>
                    {/* Decorative corner elements */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-200/30 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-200/30 to-transparent rounded-full translate-y-12 -translate-x-12"></div>

                    <div className="relative z-10">
                        {/* Header section with floating elements */}
                        <div className="flex justify-between items-start mb-8">
                            <div className="flex-1">
                                <div className="flex items-center gap-6 mb-4">
                                    <h2 className="text-4xl font-black text-gray-900 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">
                                        {application.company_name || application.company?.name || 'Unknown Company'}
                                    </h2>
                                    <div className="flex gap-3">
                                        <span className={`px-6 py-3 rounded-2xl text-sm font-bold ${statusColors.badge} shadow-lg transform hover:scale-105 transition-transform duration-200`}>
                                            {application.current_status.replace(/_/g, ' ').toUpperCase()}
                                        </span>
                                        {application.is_ghosted && (
                                            <span className="px-6 py-3 rounded-2xl text-sm font-bold bg-gradient-to-r from-gray-600 to-gray-700 text-white shadow-lg animate-pulse">
                                                👻 GHOSTED
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 mb-6">
                                    <p className="text-2xl text-gray-600 font-bold">
                                        {application.position_title || application.job_title}
                                    </p>
                                    {application.salary_range && (
                                        <span className="px-4 py-2 bg-green-100 text-green-800 rounded-xl font-semibold text-sm">
                                            💰 {application.salary_range}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Priority indicator */}
                            <div className={`${priority.bg} ${priority.border} border-2 rounded-2xl p-6 text-center min-w-32`}>
                                <div className="text-3xl mb-2">{priority.icon}</div>
                                <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Priority</p>
                                <p className={`text-lg font-bold ${priority.color}`}>
                                    {application.priority || 'MEDIUM'}
                                </p>
                            </div>

                            {/* Date card */}
                            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 text-center ml-4 border border-blue-100 shadow-lg">
                                <div className="text-2xl mb-2">📅</div>
                                <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Applied</p>
                                <p className="text-lg font-bold text-gray-900">
                                    {new Date(application.application_date).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                    })}
                                </p>
                            </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex gap-4 mb-8">
                            {application.job_url && (
                                <a
                                    href={application.job_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex items-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-2xl font-semibold shadow-lg transform hover:scale-105 transition-all duration-200"
                                >
                                    <svg className="w-5 h-5 group-hover:rotate-12 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                    </svg>
                                    View Job Posting
                                </a>
                            )}
                            {application.source && (
                                <div className="flex items-center gap-3 bg-gray-100 px-6 py-4 rounded-2xl">
                                    <span className="text-lg">🔍</span>
                                    <span className="text-gray-600 font-medium">Found via</span>
                                    <span className="font-bold text-gray-900">{application.source}</span>
                                </div>
                            )}
                        </div>

                        {/* Stats grid with creative cards */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="group bg-gradient-to-br from-emerald-50 to-green-100 rounded-2xl p-6 border-l-4 border-emerald-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="text-2xl group-hover:animate-bounce">✅</div>
                                    <div className={`w-4 h-4 rounded-full ${statusColors.bg}`}></div>
                                </div>
                                <p className="text-sm text-gray-600 font-semibold uppercase tracking-wide">Status</p>
                                <p className={`font-black text-lg ${statusColors.text}`}>
                                    {application.current_status.replace(/_/g, ' ')}
                                </p>
                            </div>

                            <div className="group bg-gradient-to-br from-purple-50 to-pink-100 rounded-2xl p-6 border-l-4 border-purple-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="text-2xl group-hover:animate-pulse">📄</div>
                                    <div className={`w-4 h-4 rounded-full ${application.has_cover_letter ? 'bg-green-400' : 'bg-gray-300'}`}></div>
                                </div>
                                <p className="text-sm text-gray-600 font-semibold uppercase tracking-wide">Cover Letter</p>
                                <p className="font-black text-lg">
                                    <span className={application.has_cover_letter ? 'text-emerald-600' : 'text-gray-400'}>
                                        {application.has_cover_letter ? 'INCLUDED' : 'MISSING'}
                                    </span>
                                </p>
                            </div>

                            <div className="group bg-gradient-to-br from-blue-50 to-cyan-100 rounded-2xl p-6 border-l-4 border-blue-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="text-2xl group-hover:animate-bounce">
                                        {application.is_ghosted ? '👻' : '💬'}
                                    </div>
                                    <div className={`w-4 h-4 rounded-full ${application.is_ghosted ? 'bg-gray-400' : 'bg-green-400'}`}></div>
                                </div>
                                <p className="text-sm text-gray-600 font-semibold uppercase tracking-wide">Response</p>
                                <p className="font-black text-lg">
                                    <span className={application.is_ghosted ? 'text-gray-500' : 'text-emerald-600'}>
                                        {application.is_ghosted ? 'GHOSTED' : 'ACTIVE'}
                                    </span>
                                </p>
                            </div>

                            <div className="group bg-gradient-to-br from-orange-50 to-yellow-100 rounded-2xl p-6 border-l-4 border-orange-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="text-2xl group-hover:animate-spin">{priority.icon}</div>
                                    <div className={`w-4 h-4 rounded-full bg-gradient-to-r from-orange-400 to-yellow-400`}></div>
                                </div>
                                <p className="text-sm text-gray-600 font-semibold uppercase tracking-wide">Priority</p>
                                <p className={`font-black text-lg ${priority.color}`}>
                                    {application.priority || 'MEDIUM'}
                                </p>
                            </div>
                        </div>

                        {/* Notes section */}
                        {application.notes && (
                            <div className="mt-8">
                                <button
                                    onClick={() => setShowNotes(!showNotes)}
                                    className="flex items-center gap-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-200 mb-4"
                                >
                                    <span className="text-lg">📝</span>
                                    {showNotes ? 'Hide Notes' : 'Show Notes'}
                                    <svg className={`w-4 h-4 transition-transform duration-200 ${showNotes ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                {showNotes && (
                                    <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 border border-gray-200 shadow-inner">
                                        <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                                            {application.notes}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Timeline section */}
                {application.statusHistory && (
                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-400 via-blue-400 to-green-400"></div>
                        <div className="flex items-center gap-4 mb-8">
                            <div className="text-3xl">🕒</div>
                            <h3 className="text-3xl font-black text-gray-900">Application Timeline</h3>
                        </div>
                        <StatusTimeline statusHistory={application.statusHistory} />
                    </div>
                )}
            </div>
        </div>
    );
};