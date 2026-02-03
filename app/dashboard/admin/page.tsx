'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { BarChart2, TrendingUp, Users, AlertCircle, MessageSquare, RefreshCw } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        avgProductivity: 0,
        activeMembers: 0,
        tasksDone: 0,
        chartData: [],
        recentSummaries: []
    })
    const [loading, setLoading] = useState(true)

    const fetchData = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/dashboard/admin')
            const data = await res.json()
            if (data.avgProductivity !== undefined) {
                setStats(data)
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])
    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Team Insights</h1>
                    <p className="text-gray-400">Real-time productivity analysis</p>
                </div>
                <button onClick={fetchData} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <RefreshCw className={`w-5 h-5 text-neon-blue ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="bg-neon-blue/5 border-neon-blue/30">
                    <div className="flex items-center justify-between">
                        <h3 className="text-neon-blue font-bold">Avg Productivity</h3>
                        <TrendingUp className="h-4 w-4 text-neon-blue" />
                    </div>
                    <p className="text-3xl font-bold text-white mt-2">{stats.avgProductivity}%</p>
                    <p className="text-xs text-green-400 mt-1">Live Data</p>
                </Card>
                <Card className="bg-neon-purple/5 border-neon-purple/30">
                    <div className="flex items-center justify-between">
                        <h3 className="text-neon-purple font-bold">Active Members</h3>
                        <Users className="h-4 w-4 text-neon-purple" />
                    </div>
                    <p className="text-3xl font-bold text-white mt-2">{stats.activeMembers}<span className="text-sm text-gray-500">/15</span></p>
                </Card>
                <Card className="bg-orange-500/5 border-orange-500/30">
                    <div className="flex items-center justify-between">
                        <h3 className="text-orange-500 font-bold">Blockers</h3>
                        <AlertCircle className="h-4 w-4 text-orange-500" />
                    </div>
                    <p className="text-3xl font-bold text-white mt-2">0</p>
                    <p className="text-xs text-gray-400 mt-1">All Clear</p>
                </Card>
                <Card className="bg-neon-green/5 border-neon-green/30">
                    <div className="flex items-center justify-between">
                        <h3 className="text-neon-green font-bold">Tasks Done</h3>
                        <BarChart2 className="h-4 w-4 text-neon-green" />
                    </div>
                    <p className="text-3xl font-bold text-white mt-2">{stats.tasksDone}</p>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <h3 className="font-bold text-white mb-6">Productivity Trend</h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={stats.chartData.length > 0 ? stats.chartData : [{ name: 'No Data', score: 0 }]}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                    <XAxis dataKey="name" stroke="#666" />
                                    <YAxis stroke="#666" domain={[0, 100]} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#121212', border: '1px solid #333' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Line type="monotone" dataKey="score" stroke="#00d4ff" strokeWidth={2} dot={{ fill: '#00d4ff' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card>
                        <h3 className="font-bold text-white mb-4">AI Team Summary</h3>
                        <div className="space-y-4">
                            {stats.recentSummaries.length > 0 ? (
                                stats.recentSummaries.map((item: any, i) => (
                                    <div key={i} className="border-b border-white/5 pb-2 last:border-0">
                                        <p className="text-sm font-bold text-neon-purple mb-1">{item.user}</p>
                                        <p className="text-sm text-gray-400">{item.summary}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 text-sm">No recent activity to summarize.</p>
                            )}
                        </div>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card className="h-full flex flex-col">
                        <h3 className="font-bold text-white mb-4 flex items-center">
                            <MessageSquare className="mr-2 h-4 w-4 text-neon-blue" />
                            Ask AI Assistant
                        </h3>
                        <div className="flex-1 bg-black/20 rounded-lg p-4 mb-4 text-sm text-gray-400 overflow-y-auto">
                            <div className="mb-4">
                                <p className="font-bold text-neon-blue mb-1">AI</p>
                                <p>Hello boss, I have analyzed the latest logs. What would you like to know?</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Ask about performance..."
                                className="flex-1 bg-dark-surface border border-white/10 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-neon-blue"
                            />
                            <button className="bg-neon-blue text-black p-2 rounded-md font-bold">
                                Go
                            </button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
