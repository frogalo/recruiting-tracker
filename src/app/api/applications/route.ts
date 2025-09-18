import {NextRequest, NextResponse} from 'next/server';
import {PrismaClient} from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/applications
export async function GET(request: NextRequest) {
    try {
        const {searchParams} = new URL(request.url);
        const status = searchParams.get('status');
        const companyId = searchParams.get('companyId');
        const isGhosted = searchParams.get('isGhosted');
        const limit = searchParams.get('limit');
        const offset = searchParams.get('offset');

        const where: any = {};

        if (status) where.current_status = status;
        if (companyId) where.companyId = parseInt(companyId);
        if (isGhosted !== null) where.is_ghosted = isGhosted === 'true';

        const applications = await prisma.jobApplication.findMany({
            where,
            include: {
                company: true,
                recruiter: true,
                statusHistory: {
                    orderBy: {changed_date: 'desc'},
                    take: 5
                },
                applicationStages: {
                    orderBy: {createdAt: 'desc'}
                }
            },
            orderBy: {updatedAt: 'desc'},
            take: limit ? parseInt(limit) : undefined,
            skip: offset ? parseInt(offset) : undefined
        });

        return NextResponse.json(applications);
    } catch (error) {
        console.error('Error fetching applications:', error);
        return NextResponse.json(
            {error: 'Failed to fetch applications'},
            {status: 500}
        );
    }
}

// POST /api/applications
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const application = await prisma.jobApplication.create({
            data: {
                job_title: body.job_title,
                job_description: body.job_description,
                salary_range: body.salary_range,
                application_date: new Date(body.application_date),
                source: body.source,
                has_cover_letter: body.has_cover_letter || false,
                companyId: body.companyId,
                recruiterId: body.recruiterId,
                current_status: body.current_status || 'APPLIED',
                priority: body.priority || 'Medium',
                notes: body.notes,
                job_url: body.job_url
            },
            include: {
                company: true,
                recruiter: true,
                statusHistory: true,
                applicationStages: true
            }
        });

        // Create initial status history entry
        await prisma.applicationStatusHistory.create({
            data: {
                applicationId: application.application_id,
                from_status: null,
                to_status: application.current_status,
                notes: 'Initial application created'
            }
        });

        return NextResponse.json(application, {status: 201});
    } catch (error) {
        console.error('Error creating application:', error);
        return NextResponse.json(
            {error: 'Failed to create application'},
            {status: 500}
        );
    }
}