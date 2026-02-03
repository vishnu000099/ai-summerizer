
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
    try {
        const params = await props.params
        const id = params.id

        const entry = await prisma.workEntry.findUnique({
            where: { id },
            include: { user: true }
        })

        if (!entry) {
            return NextResponse.json({ error: 'Entry not found' }, { status: 404 })
        }

        return NextResponse.json({ entry })

    } catch (error) {
        console.error('Summary Detail API Error:', error)
        return NextResponse.json({ error: 'Failed to fetch summary' }, { status: 500 })
    }
}
