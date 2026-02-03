'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { FileText, Mic, UploadCloud, ChevronDown, CheckCircle, Clock } from 'lucide-react'
import Link from 'next/link'

export default function SummariesPage() {
    const [summaries, setSummaries] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchSummaries = async () => {
        try {
            const listRes = await fetch('/api/dashboard/admin/summaries-list')
            if (listRes.ok) {
                const data = await listRes.json()
                setSummaries(data.entries)
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchSummaries()
        // Poll every 5 seconds for real-time updates
        const interval = setInterval(fetchSummaries, 5000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">All Work Summaries</h1>
                <p className="text-gray-400">Detailed breakdown of team submissions</p>
                <p className="text-xs text-neon-blue mt-1 animate-pulse">● Live Updating</p>
            </div>

            <div className="space-y-4">
                {loading && summaries.length === 0 ? (
                    <p className="text-gray-400">Loading summaries...</p>
                ) : summaries.length === 0 ? (
                    <Card><p className="text-gray-500">No summaries found.</p></Card>
                ) : (
                    summaries.map((entry) => (
                        <Link href={`/dashboard/admin/summaries/${entry.id}`} key={entry.id} className="block">
                            <Card className="hover:bg-white/5 transition-colors cursor-pointer group">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start space-x-4">
                                        <div className={`p-3 rounded-lg ${entry.inputType === 'VOICE' ? 'bg-neon-green/10 text-neon-green' :
                                            entry.inputType === 'FILE' ? 'bg-neon-purple/10 text-neon-purple' :
                                                'bg-neon-blue/10 text-neon-blue'
                                            }`}>
                                            {entry.inputType === 'VOICE' ? <Mic size={20} /> :
                                                entry.inputType === 'FILE' ? <UploadCloud size={20} /> :
                                                    <FileText size={20} />}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white text-lg group-hover:text-neon-blue transition-colors">{entry.user.name || entry.user.email}</h3>
                                            <p className="text-xs text-gray-500 mb-2">{new Date(entry.createdAt).toLocaleString()}</p>
                                            <div className="mb-2">
                                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Original Input:</span>
                                                <p className="text-gray-300 text-sm mt-1 bg-black/20 p-2 rounded border border-white/5">
                                                    {entry.content}
                                                </p>
                                            </div>
                                            <div>
                                                <span className="text-xs font-bold text-neon-blue uppercase tracking-wider">AI Summary:</span>
                                                <p className="text-gray-300 text-sm mt-1 leading-relaxed">
                                                    {entry.summary}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end space-y-2">
                                        <span className="px-2 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-500 border border-green-500/20 flex items-center">
                                            <CheckCircle size={12} className="mr-1" />
                                            Processed
                                        </span>
                                        {entry.productivityScore && (
                                            <span className="text-sm text-gray-400">Score: <span className="text-white font-bold">{entry.productivityScore}/100</span></span>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        </Link>
                    ))
                )}
            </div>
        </div>
    )
}
