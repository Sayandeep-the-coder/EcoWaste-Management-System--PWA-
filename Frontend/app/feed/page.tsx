"use client"

import React, { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Leaf, MessageCircle, Share2, MapPin, Loader2, Send, Sparkles, TrendingUp, CheckCircle2, Eye } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import axios from "axios"

interface Comment {
    _id?: string;
    user: string;
    username: string;
    text: string;
    createdAt: string;
}

interface Report {
    _id: string;
    user: string;
    username: string;
    title: string;
    description: string;
    location: string;
    category: string;
    image: string;
    content: string;
    points: number;
    status: string;
    priority: string;
    likes: string[];
    comments: Comment[];
    createdAt: string;
}

// Skeleton loader for premium loading state
function FeedSkeleton() {
    return (
        <div className="space-y-6 py-6 px-4 sm:px-0">
            {/* Header skeleton */}
            <div className="space-y-3 mb-8">
                <div className="h-8 w-64 rounded-xl animate-shimmer dark:bg-gray-800" />
                <div className="h-4 w-96 rounded-lg animate-shimmer dark:bg-gray-800" />
            </div>
            {/* Stats bar skeleton */}
            <div className="flex gap-4 mb-6">
                {[1, 2, 3].map(i => (
                    <div key={i} className="flex-1 h-20 rounded-2xl animate-shimmer dark:bg-gray-800" />
                ))}
            </div>
            {/* Card skeletons */}
            {[1, 2, 3].map(i => (
                <div key={i} className="rounded-2xl overflow-hidden" style={{ animationDelay: `${i * 150}ms` }}>
                    <div className="bg-white dark:bg-gray-900 p-4 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full animate-shimmer dark:bg-gray-800" />
                            <div className="space-y-2 flex-1">
                                <div className="h-4 w-32 rounded-lg animate-shimmer dark:bg-gray-800" />
                                <div className="h-3 w-48 rounded-lg animate-shimmer dark:bg-gray-800" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="h-4 w-full rounded-lg animate-shimmer dark:bg-gray-800" />
                            <div className="h-4 w-3/4 rounded-lg animate-shimmer dark:bg-gray-800" />
                        </div>
                        <div className="h-52 w-full rounded-xl animate-shimmer dark:bg-gray-800" />
                        <div className="flex gap-2">
                            <div className="h-6 w-20 rounded-full animate-shimmer dark:bg-gray-800" />
                            <div className="h-6 w-16 rounded-full animate-shimmer dark:bg-gray-800" />
                        </div>
                        <div className="flex gap-4 pt-2">
                            <div className="h-9 flex-1 rounded-lg animate-shimmer dark:bg-gray-800" />
                            <div className="h-9 flex-1 rounded-lg animate-shimmer dark:bg-gray-800" />
                            <div className="h-9 flex-1 rounded-lg animate-shimmer dark:bg-gray-800" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

// Gradient avatar colors based on username
const avatarGradients = [
    "from-emerald-400 to-green-600",
    "from-blue-400 to-indigo-600",
    "from-purple-400 to-pink-600",
    "from-amber-400 to-orange-600",
    "from-teal-400 to-cyan-600",
    "from-rose-400 to-red-600",
]

function getAvatarGradient(name: string) {
    const idx = name ? name.charCodeAt(0) % avatarGradients.length : 0
    return avatarGradients[idx]
}

export default function FeedPage() {
    const [reports, setReports] = useState<Report[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [openComments, setOpenComments] = useState<Record<string, boolean>>({})
    const [commentInputs, setCommentInputs] = useState<Record<string, string>>({})
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [likeAnimating, setLikeAnimating] = useState<Record<string, boolean>>({})

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const res = await axios.get("http://localhost:4000/verify", { withCredentials: true })
                setCurrentUserId(res.data.user.id)
            } catch (err) {
                console.error("Not authenticated")
            }
        }
        checkAuth()
        fetchReports()
    }, [])

    const fetchReports = async () => {
        try {
            const res = await axios.get("http://localhost:4000/report/list", { withCredentials: true })
            setReports(res.data.reports || [])
            setLoading(false)
        } catch (err) {
            console.error("Failed to fetch reports:", err)
            setError("Failed to load community feed. Please try again.")
            setLoading(false)
        }
    }

    const handleLike = async (reportId: string) => {
        // Trigger animation
        setLikeAnimating(prev => ({ ...prev, [reportId]: true }))
        setTimeout(() => setLikeAnimating(prev => ({ ...prev, [reportId]: false })), 500)

        try {
            const res = await axios.post(`http://localhost:4000/report/${reportId}/like`, {}, { withCredentials: true })
            setReports(reports.map(report => {
                if (report._id === reportId) {
                    let newLikes = [...(report.likes || [])]
                    if (currentUserId) {
                        if (res.data.isLiked && !newLikes.includes(currentUserId)) {
                            newLikes.push(currentUserId)
                        } else if (!res.data.isLiked) {
                            newLikes = newLikes.filter(id => id !== currentUserId)
                        }
                    }
                    return { ...report, likes: newLikes }
                }
                return report
            }))
        } catch (err) {
            console.error("Failed to like report:", err)
        }
    }

    const isLikedByMe = (report: Report) => {
        if (!currentUserId) return false
        return report.likes?.includes(currentUserId) || false
    }

    const handleCommentSubmit = async (reportId: string) => {
        const text = commentInputs[reportId]
        if (!text || text.trim() === '') return
        try {
            const res = await axios.post(`http://localhost:4000/report/${reportId}/comment`, { text }, { withCredentials: true })
            setCommentInputs(prev => ({ ...prev, [reportId]: "" }))
            setReports(reports.map(report => {
                if (report._id === reportId) {
                    return { ...report, comments: [...(report.comments || []), res.data.comment] }
                }
                return report
            }))
        } catch (err) {
            console.error("Failed to add comment:", err)
        }
    }

    const toggleComments = (reportId: string) => {
        setOpenComments(prev => ({ ...prev, [reportId]: !prev[reportId] }))
    }

    const getCategoryStyle = (category: string) => {
        const styles: Record<string, { bg: string; text: string; icon: string }> = {
            'plastic': { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-400', icon: '♻️' },
            'biodegradable': { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-400', icon: '🌿' },
            'glass': { bg: 'bg-teal-50 dark:bg-teal-900/20', text: 'text-teal-700 dark:text-teal-400', icon: '🪟' },
            'metal': { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300', icon: '⚙️' },
            'paper': { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-700 dark:text-amber-400', icon: '📄' },
            'e-waste': { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-700 dark:text-purple-400', icon: '💻' },
        }
        return styles[category] || { bg: 'bg-gray-50 dark:bg-gray-800/50', text: 'text-gray-700 dark:text-gray-300', icon: '🗂️' }
    }

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'resolved': return { bg: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800', text: 'text-emerald-700 dark:text-emerald-400', icon: <CheckCircle2 className="h-3 w-3" /> }
            case 'investigating': return { bg: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800', text: 'text-blue-700 dark:text-blue-400', icon: <Eye className="h-3 w-3" /> }
            case 'pending': return { bg: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800', text: 'text-amber-700 dark:text-amber-400', icon: <Loader2 className="h-3 w-3" /> }
            default: return { bg: 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700', text: 'text-gray-600 dark:text-gray-400', icon: null }
        }
    }

    if (loading) return <FeedSkeleton />

    return (
        <div className="py-6 px-4 sm:px-0 transition-colors duration-300">
            {/* Premium Header */}
            <div className="mb-8 animate-feed-fade-in">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 dark:from-emerald-800 dark:via-green-800 dark:to-teal-900 p-6 sm:p-8 text-white shadow-xl shadow-emerald-900/10 dark:shadow-emerald-900/30 transition-colors duration-300">
                    {/* Decorative elements */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                    <div className="absolute top-4 right-8 opacity-20">
                        <Sparkles className="h-8 w-8" />
                    </div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-2">
                            <Leaf className="h-5 w-5" />
                            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-200">Community Feed</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
                            Eco Reports & Impact 🌍
                        </h1>
                        <p className="text-sm text-emerald-100/80 max-w-md">
                            See what your community is reporting. Like, comment, and help drive positive environmental change.
                        </p>
                    </div>

                    {/* Quick stats bar */}
                    <div className="relative z-10 flex gap-4 mt-6">
                        {[
                            { label: "Reports", value: reports.length, icon: <TrendingUp className="h-3.5 w-3.5" /> },
                            { label: "Eco Likes", value: reports.reduce((s, r) => s + (r.likes?.length || 0), 0), icon: <Leaf className="h-3.5 w-3.5" /> },
                            { label: "Comments", value: reports.reduce((s, r) => s + (r.comments?.length || 0), 0), icon: <MessageCircle className="h-3.5 w-3.5" /> },
                        ].map((stat, i) => (
                            <div key={i} className="bg-white/10 dark:bg-black/20 backdrop-blur-sm rounded-xl px-4 py-2.5 flex items-center gap-2.5 border border-white/10 dark:border-white/5">
                                <div className="text-emerald-200">{stat.icon}</div>
                                <div>
                                    <div className="text-lg font-bold leading-none">{stat.value}</div>
                                    <div className="text-[10px] text-emerald-200 mt-0.5">{stat.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Error / Empty */}
            {error ? (
                <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-6 rounded-2xl border border-red-100 dark:border-red-900/50 text-center animate-feed-fade-in transition-colors duration-300">
                    <p className="font-medium">{error}</p>
                </div>
            ) : reports.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 animate-feed-fade-in transition-colors duration-300">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-100 to-emerald-50 dark:from-green-900/40 dark:to-emerald-900/20 flex items-center justify-center">
                        <Leaf className="h-10 w-10 text-emerald-400 dark:text-emerald-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No reports yet</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-xs mx-auto">
                        Be the first to submit an eco-report and start making an impact in your community!
                    </p>
                    <a href="/report" className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-600 dark:from-emerald-600 dark:to-green-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl shadow-md shadow-emerald-500/20 dark:shadow-emerald-900/40 hover:shadow-lg hover:shadow-emerald-500/30 dark:hover:shadow-emerald-900/60 transition-all duration-200">
                        <Sparkles className="h-4 w-4" />
                        Submit First Report
                    </a>
                </div>
            ) : (
                /* Feed Cards */
                <div className="space-y-5">
                    {reports.map((report, index) => {
                        const catStyle = getCategoryStyle(report.category || 'other')
                        const statusStyle = getStatusStyle(report.status)
                        const liked = isLikedByMe(report)

                        return (
                            <Card
                                key={report._id}
                                className="animate-feed-slide-up overflow-hidden border-0 rounded-2xl shadow-sm hover:shadow-lg ring-1 ring-black/[0.04] dark:ring-white/[0.05] hover:ring-black/[0.08] dark:hover:ring-white/[0.1] transition-all duration-300 bg-white dark:bg-gray-900/90 group"
                                style={{ animationDelay: `${index * 80}ms` }}
                            >
                                {/* Post Header */}
                                <CardHeader className="flex flex-row items-center gap-3.5 p-4 pb-0">
                                    {/* Gradient Avatar */}
                                    <div className="relative">
                                        <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getAvatarGradient(report.username)} flex items-center justify-center text-white font-bold text-sm shadow-md`}>
                                            {report.username ? report.username.charAt(0).toUpperCase() : "A"}
                                        </div>
                                        {/* Online dot */}
                                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white dark:border-gray-900" />
                                    </div>
                                    <div className="flex flex-col flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                                {report.username || "Anonymous Hero"}
                                            </span>
                                            {/* Verified badge */}
                                            <div className="flex-shrink-0 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center" title="Verified Reporter">
                                                <CheckCircle2 className="h-3 w-3 text-white" />
                                            </div>
                                        </div>
                                        <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1.5 mt-0.5">
                                            {formatDistanceToNow(new Date(report.createdAt || new Date()), { addSuffix: true })}
                                            {report.location && (
                                                <>
                                                    <span className="text-gray-300 dark:text-gray-600">•</span>
                                                    <MapPin className="h-3 w-3 text-gray-400 dark:text-gray-500" />
                                                    <span className="truncate max-w-[140px]">{report.location}</span>
                                                </>
                                            )}
                                        </span>
                                    </div>
                                    {/* Points badge */}
                                    {report.points > 0 && (
                                        <Badge className="bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900/40 dark:to-yellow-900/30 text-amber-700 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/50 shadow-sm text-[10px] font-bold px-2.5 py-1">
                                            ⭐ +{report.points} pts
                                        </Badge>
                                    )}
                                </CardHeader>

                                {/* Post Content */}
                                <CardContent className="p-0 mt-3">
                                    <div className="px-4 pb-3">
                                        <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1.5 leading-tight">{report.title}</h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap leading-relaxed line-clamp-3">
                                            {report.description}
                                        </p>
                                    </div>

                                    {/* Image */}
                                    {report.image && report.image !== "base64_placeholder" ? (
                                        <div className="mx-4 mb-3 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-[16/10] relative group/img">
                                            <img
                                                src={report.image.startsWith('http') || report.image.startsWith('/') ? report.image : `http://localhost:4000/${report.image}`}
                                                alt={report.title}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                    if (e.currentTarget.parentElement) {
                                                        e.currentTarget.parentElement.classList.add('flex', 'items-center', 'justify-center');
                                                        const fallback = document.createElement('div');
                                                        fallback.className = 'text-center';
                                                        fallback.innerHTML = '<div class="text-emerald-300 dark:text-emerald-700"><svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg></div>';
                                                        e.currentTarget.parentElement.appendChild(fallback);
                                                    }
                                                }}
                                            />
                                            {/* Gradient overlay on bottom */}
                                            <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/20 dark:from-black/60 to-transparent pointer-events-none opacity-0 group-hover/img:opacity-100 transition-opacity duration-300" />
                                        </div>
                                    ) : (
                                        <div className="mx-4 mb-3 rounded-xl bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 dark:from-emerald-900/20 dark:via-green-900/20 dark:to-teal-900/20 aspect-[16/10] flex items-center justify-center border border-emerald-100/50 dark:border-emerald-800/30">
                                            <div className="text-center">
                                                <Leaf className="h-12 w-12 text-emerald-200 dark:text-emerald-800 mx-auto mb-2" />
                                                <span className="text-xs text-emerald-300 dark:text-emerald-700 font-medium">Eco Report</span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Tags */}
                                    <div className="px-4 pb-3 flex gap-2 flex-wrap">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${catStyle.bg} ${catStyle.text} border border-current/10`}>
                                            <span>{catStyle.icon}</span>
                                            <span className="capitalize">{report.content || 'other waste'}</span>
                                        </span>
                                        {report.status && (
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${statusStyle.bg} ${statusStyle.text} border`}>
                                                {statusStyle.icon}
                                                <span className="capitalize">{report.status}</span>
                                            </span>
                                        )}
                                    </div>
                                </CardContent>

                                {/* Stats Row */}
                                <div className="px-4 py-2 flex justify-between text-xs text-gray-400 dark:text-gray-500">
                                    <div className="flex items-center gap-1.5">
                                        <div className="flex -space-x-1">
                                            {(report.likes?.length || 0) > 0 && (
                                                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center">
                                                    <Leaf className="h-2.5 w-2.5 text-white fill-white" />
                                                </div>
                                            )}
                                        </div>
                                        <span className="font-medium">{report.likes?.length || 0} eco likes</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="cursor-pointer hover:text-gray-600 dark:hover:text-gray-300 transition-colors" onClick={() => toggleComments(report._id)}>
                                            {report.comments?.length || 0} comments
                                        </span>
                                    </div>
                                </div>

                                <Separator className="bg-gray-100/80 dark:bg-gray-800" />

                                {/* Action Buttons */}
                                <CardFooter className="flex flex-col p-0">
                                    <div className="flex w-full">
                                        <Button
                                            variant="ghost"
                                            className={`flex-1 flex gap-2 rounded-none h-11 text-sm font-medium transition-all duration-200 ${liked
                                                ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/20 hover:bg-emerald-50 dark:hover:bg-emerald-900/40'
                                                : 'text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50/30 dark:hover:bg-gray-800'
                                                }`}
                                            onClick={() => handleLike(report._id)}
                                        >
                                            <Leaf className={`h-[18px] w-[18px] transition-all duration-200 ${liked ? 'fill-emerald-600 dark:fill-emerald-400 text-emerald-600 dark:text-emerald-400' : ''} ${likeAnimating[report._id] ? 'animate-like-burst' : ''}`} />
                                            <span>Eco Like</span>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            className="flex-1 flex gap-2 rounded-none h-11 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/30 dark:hover:bg-gray-800 transition-all duration-200"
                                            onClick={() => toggleComments(report._id)}
                                        >
                                            <MessageCircle className="h-[18px] w-[18px]" />
                                            <span>Comment</span>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            className="flex-1 flex gap-2 rounded-none h-11 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50/30 dark:hover:bg-gray-800 transition-all duration-200"
                                        >
                                            <Share2 className="h-[18px] w-[18px]" />
                                            <span>Share</span>
                                        </Button>
                                    </div>

                                    {/* Comments Section */}
                                    {openComments[report._id] && (
                                        <div className="w-full bg-gradient-to-b from-gray-50/80 to-gray-50/30 dark:from-gray-900/80 dark:to-gray-900/30 px-4 py-4 border-t border-gray-100 dark:border-gray-800 animate-float-in">
                                            {/* Comment list */}
                                            {(report.comments || []).length > 0 ? (
                                                <div className="space-y-3 max-h-64 overflow-y-auto pr-1 feed-scrollbar mb-4">
                                                    {report.comments.map((comment, idx) => (
                                                        <div key={idx} className="flex gap-2.5 animate-float-in" style={{ animationDelay: `${idx * 50}ms` }}>
                                                            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${getAvatarGradient(comment.username)} flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm`}>
                                                                {comment.username ? comment.username.charAt(0).toUpperCase() : "U"}
                                                            </div>
                                                            <div className="bg-white dark:bg-gray-800 px-3.5 py-2.5 rounded-2xl rounded-tl-md shadow-sm border border-gray-100 dark:border-gray-700 flex-1 min-w-0">
                                                                <div className="flex items-baseline justify-between gap-2">
                                                                    <span className="font-semibold text-xs text-gray-900 dark:text-gray-100">{comment.username}</span>
                                                                    <span className="text-[10px] text-gray-400 dark:text-gray-500 shrink-0">
                                                                        {formatDistanceToNow(new Date(comment.createdAt || new Date()), { addSuffix: true })}
                                                                    </span>
                                                                </div>
                                                                <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 leading-relaxed">{comment.text}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-6 mb-4">
                                                    <MessageCircle className="h-8 w-8 text-gray-200 dark:text-gray-700 mx-auto mb-2" />
                                                    <p className="text-sm text-gray-400 dark:text-gray-500">No comments yet. Start the conversation!</p>
                                                </div>
                                            )}

                                            {/* Comment input */}
                                            <div className="flex gap-2.5 items-center">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0">
                                                    Me
                                                </div>
                                                <div className="relative flex-1">
                                                    <Input
                                                        placeholder="Write a comment..."
                                                        className="pr-10 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-full h-9 text-sm shadow-sm focus-visible:ring-emerald-500 dark:focus-visible:ring-emerald-600 focus-visible:border-emerald-300 dark:focus-visible:border-emerald-700 placeholder:text-gray-400 dark:placeholder:text-gray-500 transition-colors duration-300"
                                                        value={commentInputs[report._id] || ""}
                                                        onChange={(e) => setCommentInputs(prev => ({ ...prev, [report._id]: e.target.value }))}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') handleCommentSubmit(report._id)
                                                        }}
                                                    />
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="absolute right-0.5 top-0.5 h-8 w-8 rounded-full text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-700 dark:hover:text-emerald-300 disabled:opacity-30 transition-all duration-200"
                                                        onClick={() => handleCommentSubmit(report._id)}
                                                        disabled={!commentInputs[report._id]?.trim()}
                                                    >
                                                        <Send className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </CardFooter>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

