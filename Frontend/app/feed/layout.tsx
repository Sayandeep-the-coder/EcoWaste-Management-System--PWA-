import Link from "next/link";
import { Users, LayoutDashboard, Map, Leaf, TrendingUp, Award, Heart } from "lucide-react";

export default function FeedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950/20 flex flex-col md:flex-row transition-colors duration-300">
            {/* Premium Sidebar */}
            <aside className="w-full md:w-72 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-r border-gray-100 dark:border-gray-800 sticky top-0 md:h-screen z-20 hidden md:flex md:flex-col shadow-sm transition-colors duration-300">
                {/* Logo / Brand */}
                <div className="px-6 py-6 border-b border-gray-100/80 dark:border-gray-800/80">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/20 group-hover:shadow-green-500/40 transition-shadow duration-300">
                            <Leaf className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <span className="font-bold text-lg text-gray-900 dark:text-white tracking-tight">EcoWaste</span>
                            <span className="block text-[10px] text-emerald-600 dark:text-emerald-400 font-medium tracking-widest uppercase">Community</span>
                        </div>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-6 space-y-1.5">
                    <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white transition-all duration-200 group">
                        <LayoutDashboard className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                        <span className="font-medium text-sm">Dashboard</span>
                    </Link>
                    <Link href="/feed" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-emerald-900/20 dark:to-green-900/10 text-emerald-700 dark:text-emerald-300 shadow-sm border border-green-100/60 dark:border-emerald-800/30 transition-all duration-200 relative overflow-hidden">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-green-500 to-emerald-500 rounded-r-full" />
                        <Users className="h-5 w-5" />
                        <span className="font-semibold text-sm">Community Feed</span>
                    </Link>
                    <Link href="/report" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white transition-all duration-200 group">
                        <Map className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                        <span className="font-medium text-sm">Submit Report</span>
                    </Link>
                </nav>

                {/* Sidebar Footer — Eco Tip */}
                <div className="px-4 pb-6">
                    <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/40 dark:to-green-900/20 rounded-2xl p-4 border border-green-100/50 dark:border-emerald-800/30 transition-colors duration-300">
                        <div className="flex items-center gap-2 mb-2">
                            <Leaf className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Eco Tip</span>
                        </div>
                        <p className="text-xs text-emerald-800/70 dark:text-emerald-200/70 leading-relaxed">
                            Segregating waste at source can reduce landfill waste by up to 70%. Start today! 🌿
                        </p>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 max-w-2xl mx-auto w-full pb-20 md:pb-0">
                {children}
            </main>

            {/* Right Sidebar — Trending / Stats (Desktop only) */}
            <aside className="hidden xl:flex xl:w-72 flex-col p-6 gap-5 sticky top-0 h-screen overflow-y-auto">
                {/* Community Stats */}
                <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm transition-colors duration-300">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                        Community Stats
                    </h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Active Reporters</span>
                            <span className="text-sm font-bold text-gray-900 dark:text-white">142</span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 transition-colors duration-300">
                            <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-1.5 rounded-full" style={{ width: '72%' }} />
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Reports This Week</span>
                            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">+38</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Issues Resolved</span>
                            <span className="text-sm font-bold text-green-600 dark:text-green-400">89%</span>
                        </div>
                    </div>
                </div>

                {/* Top Contributors */}
                <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm transition-colors duration-300">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Award className="h-4 w-4 text-yellow-500" />
                        Top Eco Heroes
                    </h3>
                    <div className="space-y-3">
                        {["Green Guardian", "Eco Warrior", "Clean Champion"].map((name, i) => (
                            <div key={i} className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${i === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500' :
                                    i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700' :
                                        'bg-gradient-to-br from-amber-600 to-orange-700'
                                    }`}>
                                    {i + 1}
                                </div>
                                <div className="flex-1">
                                    <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{name}</div>
                                    <div className="text-[10px] text-gray-400 dark:text-gray-500">{[128, 95, 73][i]} reports</div>
                                </div>
                                <Heart className="h-3 w-3 text-pink-400 dark:text-pink-500" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Links */}
                <div className="bg-gradient-to-br from-emerald-500 to-green-600 dark:from-emerald-700 dark:to-green-800 rounded-2xl p-5 text-white shadow-lg shadow-emerald-500/15 dark:shadow-emerald-900/30 transition-colors duration-300">
                    <h3 className="text-sm font-bold mb-2">🌍 Make an Impact</h3>
                    <p className="text-xs text-white/80 dark:text-white/70 mb-4 leading-relaxed">
                        Your reports help authorities respond faster and keep communities cleaner.
                    </p>
                    <Link href="/report" className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors duration-200">
                        <Map className="h-3.5 w-3.5" />
                        Submit Report
                    </Link>
                </div>
            </aside>
        </div>
    );
}
