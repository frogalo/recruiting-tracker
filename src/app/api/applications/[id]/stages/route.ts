import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/applications/[id]/stages
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const applicationId = parseInt(params.id);

        const stages = await prisma.applicationStage.findMany({
            where: { applicationId },
            orderBy: { scheduled_date: 'asc' }
        });

        return NextResponse.json(stages);
    } catch (error) {
        console.error('Error fetching stages:', error);
        return NextResponse.json(
            { error: 'Failed to fetch stages' },
            { status: 500 }
        );
    }
}

// POST /api/applications/[id]/stages
export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const applicationId = parseInt(params.id);
        const body = await request.json();

        const stage = await prisma.applicationStage.create({
            data: {
                applicationId,
                stage_type: body.stage_type,
                stage_name: body.stage_name,
                scheduled_date: body.scheduled_date ? new Date(body.scheduled_date) : undefined,
                completed_date: body.completed_date ? new Date(body.completed_date) : undefined,
                outcome: body.outcome,
                interviewer: body.interviewer,
                duration: body.duration,
                feedback: body.feedback,
                next_steps: body.next_steps
            }
        });

        return NextResponse.json(stage, { status: 201 });
    } catch (error) {
        console.error('Error creating stage:', error);
        return NextResponse.json(
            { error: 'Failed to create stage' },
            { status: 500 }
        );
    }
}