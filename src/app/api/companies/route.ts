import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/companies
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search');

        const where = search ? {
            OR: [
                { name: { contains: search, mode: 'insensitive' as const } },
                { industry: { contains: search, mode: 'insensitive' as const } }
            ]
        } : {};

        const companies = await prisma.company.findMany({
            where,
            include: {
                _count: {
                    select: { jobApplications: true }
                }
            },
            orderBy: { name: 'asc' }
        });

        return NextResponse.json(companies);
    } catch (error) {
        console.error('Error fetching companies:', error);
        return NextResponse.json(
            { error: 'Failed to fetch companies' },
            { status: 500 }
        );
    }
}

// POST /api/companies
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const company = await prisma.company.create({
            data: {
                name: body.name,
                website: body.website,
                industry: body.industry,
                location: body.location,
                size: body.size
            }
        });

        return NextResponse.json(company, { status: 201 });
    } catch (error) {
        console.error('Error creating company:', error);
        return NextResponse.json(
            { error: 'Failed to create company' },
            { status: 500 }
        );
    }
}