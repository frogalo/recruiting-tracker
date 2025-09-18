import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/recruiters
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search');

        const where = search ? {
            OR: [
                { name: { contains: search, mode: 'insensitive' as const } },
                { email: { contains: search, mode: 'insensitive' as const } },
                { company: { contains: search, mode: 'insensitive' as const } }
            ]
        } : {};

        const recruiters = await prisma.recruiter.findMany({
            where,
            include: {
                _count: {
                    select: { jobApplications: true }
                }
            },
            orderBy: { name: 'asc' }
        });

        return NextResponse.json(recruiters);
    } catch (error) {
        console.error('Error fetching recruiters:', error);
        return NextResponse.json(
            { error: 'Failed to fetch recruiters' },
            { status: 500 }
        );
    }
}

// POST /api/recruiters
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const recruiter = await prisma.recruiter.create({
            data: {
                name: body.name,
                email: body.email,
                phone: body.phone,
                company: body.company
            }
        });

        return NextResponse.json(recruiter, { status: 201 });
    } catch (error) {
        console.error('Error creating recruiter:', error);
        return NextResponse.json(
            { error: 'Failed to create recruiter' },
            { status: 500 }
        );
    }
}