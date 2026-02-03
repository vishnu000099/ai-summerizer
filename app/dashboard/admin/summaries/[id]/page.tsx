'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ChevronLeft, FileText, Mic, UploadCloud, Calendar, User, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function SummaryDetailPage() {
    const params = useParams()
    const id = params?.id as string

    const [entry, setEntry] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!id) return
        const fetchEntry = async () => {
            try {
                const res = await fetch(`/api/dashboard/admin/summaries/${id}`)
                if (res.ok) {
                    const data = await res.json()
                    setEntry(data.entry)
                }
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetchEntry()
    }, [id])

    if (loading) return <div className="text-gray-400 p-8">Loading detailed analysis...</div>
    if (!entry) return <div className="text-red-400 p-8">Entry not found.</div>

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <Link href="/dashboard/admin/summaries" className="flex items-center text-gray-400 hover:text-white transition-colors">
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back to List
            </Link>

            {/* Header */}
            <div className="flex items-start justify-between border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Work Entry Analysis</h1>
                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                        <div className="flex items-center"><User size={14} className="mr-1" /> {entry.user.name || entry.user.email}</div>
                        <div className="flex items-center"><Calendar size={14} className="mr-1" /> {new Date(entry.createdAt).toLocaleString()}</div>
                        <div className={`px-2 py-0.5 rounded text-xs font-bold ${entry.inputType === 'VOICE' ? 'bg-neon-green/20 text-neon-green' :
                                entry.inputType === 'FILE' ? 'bg-neon-purple/20 text-neon-purple' :
                                    'bg-neon-blue/20 text-neon-blue'
                            }`}>
                            {entry.inputType} MODE
                        </div>
                    </div>
                </div>
                {entry.productivityScore && (
                    <div className="text-right">
                        <div className="text-3xl font-bold text-neon-blue">{entry.productivityScore}</div>
                        <div className="text-xs text-gray-500 uppercase tracking-widest">Productivity Score</div>
                    </div>
                )}
            </div>

            {/* AI Analysis Section */}
            <Card className="border-neon-purple/30 bg-neon-purple/5">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                    <span className="bg-neon-purple/20 p-2 rounded mr-3"><FileText size={20} className="text-neon-purple" /></span>
                    Detailed AI Analysis
                </h2>
                <div className="prose prose-invert max-w-none text-gray-300 space-y-4 whitespace-pre-wrap leading-relaxed">
                    {entry.detailedAnalysis || entry.summary}
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Original Input */}
                <Card>
                    <h3 className="text-lg font-bold text-white mb-4">Original Input</h3>
                    <div className="bg-black/30 rounded-lg p-4 border border-white/10 text-sm text-gray-400 font-mono whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                        {entry.content}
                    </div>
                </Card>

                {/* Key Metrics / Tasks */}
                <Card>
                    <h3 className="text-lg font-bold text-white mb-4">Extracted Tasks</h3>
                    <ul className="space-y-2">
                        {entry.keyTasks && JSON.parse(entry.keyTasks).map((task: string, i: number) => (
                            <li key={i} className="flex items-start text-gray-300">
                                <CheckCircle size={16} className="text-green-500 mr-2 mt-0.5 shrink-0" />
                                <span>{task}</span>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>
        </div>
    )
}
