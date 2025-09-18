export function formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export function getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
        case 'applied':
            return 'bg-blue-100 text-blue-800';
        case 'phone screen':
            return 'bg-yellow-100 text-yellow-800';
        case 'offer':
            return 'bg-green-100 text-green-800';
        case 'rejected':
            return 'bg-red-100 text-red-800';
        case 'ghosted':
            return 'bg-gray-100 text-gray-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

export function classNames(...classes: string[]): string {
    return classes.filter(Boolean).join(' ');
}