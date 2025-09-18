import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/recruiters/[id]
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const id = parseInt(params.id);

        const recruiter = await prisma.recruiter.findUnique({
            where: { recruiter_id: id },
            include: {
                jobApplications: {
                    include: {
                        company: true
                    },
                    orderBy: { application_date: 'desc' }
                }
            }
        });

        if (!recruiter) {
            return NextResponse.json(
                { error: 'Recruiter not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(recruiter);
    } catch (error) {
        console.error('Error fetching recruiter:', error);
        return NextResponse.json(
            { error: 'Failed to fetch recruiter' },
            { status: 500 }
        );
    }
}

// PUT /api/recruiters/[id]
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const id = parseInt(params.id);
        const body = await request.json();

        const recruiter = await prisma.recruiter.update({
            where: { recruiter_id: id },
            data: {
                name: body.name,
                email: body.email,
                phone: body.phone,
                company: body.company
            }
        });

        return NextResponse.json(recruiter);
    } catch (error) {
        console.error('Error updating recruiter:', error);
        return NextResponse.json(
            { error: 'Failed to update recruiter' },
            { status: 500 }
        );
    }
}

// DELETE /api/recruiters/[id]
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const id = parseInt(params.id);

        await prisma.recruiter.delete({
            where: { recruiter_id: id }
        });

        return NextResponse.json({ message: 'Recruiter deleted successfully' });
    } catch (error) {
        console.error('Error deleting recruiter:', error);
        return NextResponse.json(
            { error: 'Failed to delete recruiter' },
            { status: 500 }
        );
    }
}