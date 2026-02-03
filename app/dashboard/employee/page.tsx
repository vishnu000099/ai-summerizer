'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Plus, CheckCircle, Clock, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

// Mock Data for MVP - normally fetch from API
const recentEntries = [
    { id: 1, date: 'Today', summary: 'Completed API integration for user auth.', score: 85, status: 'PROCESSED' },
    { id: 2, date: 'Yesterday', summary: 'Fixed CSS bugs in sidebar.', score: 92, status: 'PROCESSED' },
    { id: 3, date: 'Feb 1', summary: 'Research on Prisma migrations.', score: 78, status: 'PENDING' },
]

export default function EmployeeDashboard() {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">My Work Log</h1>
                    <p className="text-gray-400">Track your daily progress and AI insights</p>
                </div>
                <Link href="/dashboard/employee/upload">
                    <Button className="neon-btn">
                        <Plus className="mr-2 h-4 w-4" />
                        New Entry
                    </Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-l-4 border-neon-blue">
                    <h3 className="text-gray-400 text-sm font-medium">Weekly Score</h3>
                    <p className="text-3xl font-bold text-white mt-2">88<span className="text-sm text-gray-500">/100</span></p>
                </Card>
                <Card className="border-l-4 border-neon-purple">
                    <h3 className="text-gray-400 text-sm font-medium">Entries This Week</h3>
                    <p className="text-3xl font-bold text-white mt-2">4</p>
                </Card>
                <Card className="border-l-4 border-neon-green">
                    <h3 className="text-gray-400 text-sm font-medium">Tasks Completed</h3>
                    <p className="text-3xl font-bold text-white mt-2">12</p>
                </Card>
            </div>

            <h2 className="text-xl font-bold text-white mt-8">Recent Activities</h2>
            <div className="space-y-4">
                {recentEntries.map((entry) => (
                    <Card key={entry.id} className="flex items-center justify-between hover:bg-white/5 transition-colors cursor-pointer">
                        <div className="flex items-center space-x-4">
                            <div className={`p-2 rounded-full ${entry.status === 'PROCESSED' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                                {entry.status === 'PROCESSED' ? <CheckCircle className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                            </div>
                            <div>
                                <p className="font-medium text-white">{entry.summary}</p>
                                <p className="text-sm text-gray-400">{entry.date}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            {entry.score && (
                                <div className="text-right">
                                    <span className="text-xs text-gray-500 block">Productivity</span>
                                    <span className="font-bold text-neon-blue">{entry.score}%</span>
                                </div>
                            )}
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    )
}
