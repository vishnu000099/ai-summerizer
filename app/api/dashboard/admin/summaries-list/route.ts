
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        const workEntries = await prisma.workEntry.findMany({
            orderBy: { createdAt: 'desc' },
            include: { user: true }
        })

        return NextResponse.json({
            entries: workEntries
        })

    } catch (error) {
        console.error('Summaries List API Error:', error)
        return NextResponse.json({ error: 'Failed to fetch summaries' }, { status: 500 })
    }
}
