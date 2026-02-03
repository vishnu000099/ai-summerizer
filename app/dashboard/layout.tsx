'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FileText, BarChart2, LogOut, User } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    // const { data: session } = useSession()
    // Mock Session for Dev
    const session = {
        user: {
            name: "Local Admin",
            email: "admin@local.dev",
            role: "ADMIN"
        }
    }
    const pathname = usePathname()
    // Show everything for dev convenience
    const isEmployee = true
    const isAdmin = true

    const navItems = [
        {
            name: 'Boss Overview',
            href: '/dashboard/admin',
            icon: LayoutDashboard,
            show: isAdmin
        },
        {
            name: 'My Dashboard',
            href: '/dashboard/employee',
            icon: LayoutDashboard,
            show: isEmployee
        },
        {
            name: 'Upload Work',
            href: '/dashboard/employee/upload',
            icon: FileText,
            show: isEmployee
        },
        {
            name: 'Summaries',
            href: '/dashboard/admin/summaries',
            icon: FileText,
            show: isAdmin
        },
    ]

    return (
        <div className="min-h-screen bg-dark-bg text-white flex">
            {/* Sidebar */}
            <aside className="w-64 border-r border-white/10 bg-dark-card/50 flex flex-col hidden md:flex">
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 rounded-full bg-neon-blue flex items-center justify-center font-bold text-black text-xs">
                            AI
                        </div>
                        <span className="font-bold tracking-tight">Work Summarizer</span>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {navItems.filter(item => item.show).map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center space-x-3 px-4 py-3 rounded-lg transition-all",
                                    isActive
                                        ? "bg-neon-blue/10 text-neon-blue font-medium"
                                        : "text-gray-400 hover:text-white hover:bg-white/5"
                                )}
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.name}</span>
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-white/10">
                    <div className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-dark-surface">
                        <div className="w-8 h-8 rounded-full bg-neon-purple flex items-center justify-center">
                            <User className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{session?.user?.name || 'User'}</p>
                            <p className="text-xs text-gray-500 truncate">{session?.user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => signOut({ callbackUrl: '/login' })}
                        className="w-full mt-4 flex items-center justify-center space-x-2 text-red-400 hover:text-red-300 transition-colors text-sm"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-[url('/grid.svg')]">
                <header className="md:hidden p-4 border-b border-white/10 flex justify-between items-center bg-dark-card">
                    <span className="font-bold">AI Summarizer</span>
                    <button onClick={() => signOut()}><LogOut className="w-5 h-5" /></button>
                </header>
                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    )
}
