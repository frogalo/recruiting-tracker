import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/applications/[id]
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const id = parseInt(params.id);

        const application = await prisma.jobApplication.findUnique({
            where: { application_id: id },
            include: {
                company: true,
                recruiter: true,
                statusHistory: {
                    orderBy: { changed_date: 'desc' }
                },
                applicationStages: {
                    orderBy: { scheduled_date: 'asc' }
                }
            }
        });

        if (!application) {
            return NextResponse.json(
                { error: 'Application not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(application);
    } catch (error) {
        console.error('Error fetching application:', error);
        return NextResponse.json(
            { error: 'Failed to fetch application' },
            { status: 500 }
        );
    }
}

// PUT /api/applications/[id]
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const id = parseInt(params.id);
        const body = await request.json();

        // Get current application to check for status changes
        const currentApp = await prisma.jobApplication.findUnique({
            where: { application_id: id }
        });

        if (!currentApp) {
            return NextResponse.json(
                { error: 'Application not found' },
                { status: 404 }
            );
        }

        // Update application
        const application = await prisma.jobApplication.update({
            where: { application_id: id },
            data: {
                job_title: body.job_title,
                job_description: body.job_description,
                salary_range: body.salary_range,
                application_date: body.application_date ? new Date(body.application_date) : undefined,
                source: body.source,
                has_cover_letter: body.has_cover_letter,
                companyId: body.companyId,
                recruiterId: body.recruiterId,
                current_status: body.current_status,
                is_ghosted: body.is_ghosted,
                ghosted_date: body.is_ghosted && !currentApp.is_ghosted ? new Date() :
                    !body.is_ghosted ? null : undefined,
                priority: body.priority,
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

        // Create status history if status changed
        if (body.current_status && body.current_status !== currentApp.current_status) {
            await prisma.applicationStatusHistory.create({
                data: {
                    applicationId: id,
                    from_status: currentApp.current_status,
                    to_status: body.current_status,
                    notes: body.statusChangeNotes || 'Status updated'
                }
            });
        }

        return NextResponse.json(application);
    } catch (error) {
        console.error('Error updating application:', error);
        return NextResponse.json(
            { error: 'Failed to update application' },
            { status: 500 }
        );
    }
}

// DELETE /api/applications/[id]
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const id = parseInt(params.id);

        await prisma.jobApplication.delete({
            where: { application_id: id }
        });

        return NextResponse.json({ message: 'Application deleted successfully' });
    } catch (error) {
        console.error('Error deleting application:', error);
        return NextResponse.json(
            { error: 'Failed to delete application' },
            { status: 500 }
        );
    }
}