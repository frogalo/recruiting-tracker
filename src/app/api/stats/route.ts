import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/applications/stats
export async function GET(request: NextRequest) {
    try {
        const [
            totalApplications,
            statusCounts,
            ghostedCount,
            recentApplications
        ] = await Promise.all([
            prisma.jobApplication.count(),
            prisma.jobApplication.groupBy({
                by: ['current_status'],
                _count: true
            }),
            prisma.jobApplication.count({
                where: { is_ghosted: true }
            }),
            prisma.jobApplication.count({
                where: {
                    application_date: {
                        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
                    }
                }
            })
        ]);

        const stats = {
            total: totalApplications,
            ghosted: ghostedCount,
            recentApplications,
            statusBreakdown: statusCounts.reduce((acc, item) => {
                acc[item.current_status] = item._count;
                return acc;
            }, {} as Record<string, number>)
        };

        return NextResponse.json(stats);
    } catch (error) {
        console.error('Error fetching stats:', error);
        return NextResponse.json(
            { error: 'Failed to fetch stats' },
            { status: 500 }
        );
    }
}