"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield } from "lucide-react";
import Link from "next/link";
import { PageTransition } from "@/components/ui/PageTransition";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { TeamCard } from "@/components/teams/TeamCard";
import type { Player } from "@/types";

interface TeamWithStats {
    id: number;
    name: string;
    logoUrl: string;
    primaryColor: string;
    secondaryColor: string;
    budgetRemaining: number;
    budgetTotal: number;
    playerCount: number;
    averageRating: number;
    totalSpent: number;
    players: Pick<Player, "id" | "name" | "cardImageUrl" | "photoUrl" | "position" | "overallRating" | "soldPrice">[];
}

export default function TeamsPage() {
    const [teams, setTeams] = useState<TeamWithStats[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        async function fetchTeams() {
            try {
                const res = await fetch("/api/teams");
                if (res.ok) {
                    const data = await res.json();
                    setTeams(data);
                } else {
                    setError(true);
                }
            } catch (error) {
                console.error("Failed to fetch teams:", error);
                setError(true);
            } finally {
                setLoading(false);
            }
        }
        fetchTeams();
    }, []);

    return (
        <PageTransition>
            <main
                className="min-h-screen py-12 px-6"
                style={{ background: "linear-gradient(135deg, #0a0e1a, #0d1225, #111833)" }}
            >
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-12"
                    >
                        <h1
                            className="text-5xl font-bold mb-2"
                            style={{
                                fontFamily: "var(--font-oswald)",
                                background: "linear-gradient(135deg, #ffd700, #d4af37)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            Teams
                        </h1>
                        <p className="text-text-secondary">
                            {loading
                                ? "Loading teams..."
                                : `${teams.length} team${teams.length !== 1 ? "s" : ""} competing`}
                        </p>
                    </motion.div>

                    {/* Loading State */}
                    {loading && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="p-7 rounded-2xl relative overflow-hidden"
                                    style={{
                                        background: "rgba(15, 19, 40, 0.6)",
                                        border: "1px solid rgba(255, 255, 255, 0.05)",
                                        height: "280px",
                                    }}
                                >
                                    {/* Shimmer */}
                                    <div className="loading-shimmer absolute inset-0 opacity-10" />

                                    {/* Header Skeleton */}
                                    <div className="flex items-center gap-4 mb-5">
                                        <div className="w-16 h-16 rounded-full bg-white/10" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-8 w-1/2 bg-white/10 rounded" />
                                        </div>
                                    </div>

                                    {/* Budget Bar Skeleton */}
                                    <div className="h-4 w-full bg-white/10 rounded-full mb-5" />

                                    {/* Stats Skeleton */}
                                    <div className="flex gap-2 mb-8">
                                        <div className="h-6 w-20 bg-white/10 rounded" />
                                        <div className="h-6 w-24 bg-white/10 rounded" />
                                        <div className="h-6 w-24 bg-white/10 rounded" />
                                    </div>

                                    {/* Roster Skeleton */}
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((j) => (
                                            <div
                                                key={j}
                                                className="w-[60px] h-[86px] rounded-md bg-white/5"
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <ErrorState
                            message="Failed to load teams"
                            onRetry={() => window.location.reload()}
                        />
                    )}

                    {/* Empty State */}
                    {!loading && !error && teams.length === 0 && (
                        <EmptyState
                            icon={Shield}
                            title="No teams created yet"
                            description="Teams need to be created before the auction can begin"
                            actionLabel="Go to Admin"
                            onAction={() => window.location.href = "/admin"}
                        />
                    )}

                    {/* Teams Grid */}
                    {!loading && !error && teams.length > 0 && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {teams.map((team, index) => (
                                <TeamCard key={team.id} team={team} index={index} />
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </PageTransition>
    );
}
