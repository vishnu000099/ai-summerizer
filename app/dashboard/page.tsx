'use client'

import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { LayoutDashboard, User } from 'lucide-react'
import Link from 'next/link'

export default function DashboardSelection() {
    return (
        <div className="flex h-full items-center justify-center p-8">
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="flex flex-col items-center justify-center p-10 hover:bg-white/5 transition-colors text-center space-y-4">
                    <div className="w-20 h-20 bg-neon-purple/20 rounded-full flex items-center justify-center mb-4">
                        <LayoutDashboard className="w-10 h-10 text-neon-purple" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Admin Dashboard</h2>
                    <p className="text-gray-400">View team analytics, reports, and insights.</p>
                    <Link href="/dashboard/admin">
                        <Button className="neon-btn w-full mt-4">Go to Admin View</Button>
                    </Link>
                </Card>

                <Card className="flex flex-col items-center justify-center p-10 hover:bg-white/5 transition-colors text-center space-y-4">
                    <div className="w-20 h-20 bg-neon-blue/20 rounded-full flex items-center justify-center mb-4">
                        <User className="w-10 h-10 text-neon-blue" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Employee Dashboard</h2>
                    <p className="text-gray-400">Submit daily work, view history, and tasks.</p>
                    <Link href="/dashboard/employee">
                        <Button variant="outline" className="w-full mt-4 border-neon-blue text-neon-blue hover:bg-neon-blue/10">Go to Employee View</Button>
                    </Link>
                </Card>
            </div>
        </div>
    )
}
