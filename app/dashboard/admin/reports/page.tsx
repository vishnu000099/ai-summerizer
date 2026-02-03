'use client'

import { Card } from '@/components/ui/Card'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const reports = [
    { id: 1, name: 'John Doe', role: 'Dev', date: '2023-10-24', tasks: 'Auth System', score: 92, status: 'Completed' },
    { id: 2, name: 'Jane Smith', role: 'Design', date: '2023-10-24', tasks: 'Dashboard UI', score: 88, status: 'In Review' },
    { id: 3, name: 'Mike Johnson', role: 'Ops', date: '2023-10-24', tasks: 'Server Maintenance', score: 75, status: 'Completed' },
]

export default function ReportsPage() {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Detailed Reports</h1>
                    <p className="text-gray-400">View and export employee performance data</p>
                </div>
                <Button variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Export CSV
                </Button>
            </div>

            <Card className="overflow-hidden p-0">
                <table className="w-full text-left text-sm">
                    <thead className="bg-white/5 text-gray-400">
                        <tr>
                            <th className="p-4 font-medium">Employee</th>
                            <th className="p-4 font-medium">Role</th>
                            <th className="p-4 font-medium">Date</th>
                            <th className="p-4 font-medium">Key Tasks</th>
                            <th className="p-4 font-medium">Productivity</th>
                            <th className="p-4 font-medium">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                        {reports.map((report) => (
                            <tr key={report.id} className="hover:bg-white/5 transition-colors">
                                <td className="p-4 font-medium text-white">{report.name}</td>
                                <td className="p-4 text-gray-400">{report.role}</td>
                                <td className="p-4 text-gray-400">{report.date}</td>
                                <td className="p-4 text-white">{report.tasks}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${report.score > 80 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                        {report.score}%
                                    </span>
                                </td>
                                <td className="p-4 text-gray-400">{report.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
        </div>
    )
}
