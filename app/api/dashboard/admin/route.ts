
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        const workEntries = await prisma.workEntry.findMany({
            orderBy: { createdAt: 'desc' },
            include: { user: true }
        })

        // Calculate Stats
        const totalEntries = workEntries.length
        const avgProductivity = totalEntries > 0
            ? Math.round(workEntries.reduce((acc, curr) => acc + (curr.productivityScore || 0), 0) / totalEntries)
            : 0

        // Active Members (Unique Users who posted)
        const activeMembers = new Set(workEntries.map(e => e.userId)).size

        // Tasks Done (Sum of array length of keyTasks)
        let tasksDone = 0
        workEntries.forEach(entry => {
            try {
                const tasks = JSON.parse(entry.keyTasks || '[]')
                tasksDone += tasks.length
            } catch (e) { }
        })

        // Chart Data (Last 7 entries or grouped by date - simplified for now)
        const chartData = workEntries.slice(0, 5).reverse().map(entry => ({
            name: new Date(entry.createdAt).toLocaleDateString('en-US', { weekday: 'short' }),
            score: entry.productivityScore || 0
        }))

        // Recent Summaries
        const recentSummaries = workEntries.slice(0, 3).map(entry => ({
            user: entry.user.name || entry.user.email,
            summary: entry.summary
        }))

        return NextResponse.json({
            avgProductivity,
            activeMembers,
            tasksDone,
            chartData,
            recentSummaries
        })

    } catch (error) {
        console.error('Admin Dashboard API Error:', error)
        return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
    }
}
