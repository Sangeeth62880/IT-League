"use client";

import React, { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Users, Star, Wallet, PiggyBank } from "lucide-react";
import Link from "next/link";
import { FormationView } from "@/components/teams/FormationView";
import { ErrorState } from "@/components/ui/ErrorState";
import { PageTransition } from "@/components/ui/PageTransition";
import type { Player } from "@/types";

interface TeamDetail {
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
    players: Player[];
}

export default function TeamDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const [team, setTeam] = useState<TeamDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        async function fetchTeam() {
            try {
                const res = await fetch(`/api/teams/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setTeam(data);
                } else {
                    setError(true);
                }
            } catch (error) {
                console.error("Failed to fetch team:", error);
                setError(true);
            } finally {
                setLoading(false);
            }
        }
        fetchTeam();
    }, [id]);

    if (loading) {
        return (
            <PageTransition>
                <main
                    className="min-h-screen py-8 px-6"
                    style={{ background: "linear-gradient(135deg, #0a0e1a, #0d1225, #111833)" }}
                >
                    <div className="max-w-6xl mx-auto">
                        <div className="w-32 h-6 bg-white/10 rounded mb-6 loading-shimmer" />

                        <div className="flex items-center gap-6 mb-10">
                            <div className="w-20 h-20 rounded-full bg-white/10 loading-shimmer" />
                            <div className="h-12 w-64 bg-white/10 rounded loading-shimmer" />
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                            {[1, 2, 3, 4].map((i) => (
                                <div
                                    key={i}
                                    className="p-5 rounded-xl h-24 bg-white/5 loading-shimmer"
                                />
                            ))}
                        </div>

                        <div className="h-8 w-40 bg-white/10 rounded mb-6 loading-shimmer" />
                        <div className="h-[400px] w-full bg-white/5 rounded-xl mb-12 loading-shimmer" />

                        <div className="h-8 w-40 bg-white/10 rounded mb-6 loading-shimmer" />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 loading-shimmer h-24" />
                            ))}
                        </div>
                    </div>
                </main>
            </PageTransition>
        );
    }

    if (error || !team) {
        return (
            <main
                className="min-h-screen flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #0a0e1a, #0d1225, #111833)" }}
            >
                <ErrorState
                    message="Team not found"
                    actionLabel="Back to Teams"
                    onRetry={() => window.location.href = "/teams"}
                />
            </main>
        );
    }

    const formatCurrency = (amount: number) => {
        if (amount >= 100000) {
            return `₹${(amount / 1000).toFixed(0)}K`;
        }
        return `₹${amount.toLocaleString()}`;
    };

    return (
        <PageTransition>
            <main
                className="min-h-screen py-8 px-6"
                style={{ background: "linear-gradient(135deg, #0a0e1a, #0d1225, #111833)" }}
            >
                <div className="max-w-6xl mx-auto">
                    {/* Back button */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <Link
                            href="/teams"
                            className="inline-flex items-center gap-2 text-text-secondary hover:text-white transition-colors mb-6"
                        >
                            <ArrowLeft size={18} />
                            <span>Back to Teams</span>
                        </Link>
                    </motion.div>

                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-6 mb-10"
                    >
                        {/* Logo */}
                        {team.logoUrl ? (
                            <img
                                src={team.logoUrl}
                                alt={team.name}
                                className="w-20 h-20 rounded-full object-cover"
                            />
                        ) : (
                            <div
                                className="w-20 h-20 rounded-full flex items-center justify-center text-4xl font-bold"
                                style={{
                                    background: `linear-gradient(135deg, ${team.primaryColor}, ${team.secondaryColor})`,
                                    color: "#fff",
                                    fontFamily: "var(--font-teko)",
                                }}
                            >
                                {team.name.charAt(0).toUpperCase()}
                            </div>
                        )}

                        {/* Team name */}
                        <h1
                            className="text-5xl font-bold"
                            style={{
                                fontFamily: "var(--font-teko)",
                                color: team.primaryColor,
                            }}
                        >
                            {team.name}
                        </h1>
                    </motion.div>

                    {/* Stats Row */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10"
                    >
                        {[
                            { icon: Users, label: "Players", value: team.playerCount.toString() },
                            { icon: Star, label: "Avg Rating", value: team.averageRating.toString() || "—" },
                            { icon: Wallet, label: "Budget Spent", value: formatCurrency(team.totalSpent) },
                            { icon: PiggyBank, label: "Budget Remaining", value: formatCurrency(team.budgetRemaining) },
                        ].map((stat, i) => (
                            <div
                                key={stat.label}
                                className="p-5 rounded-xl"
                                style={{
                                    background: "rgba(26, 31, 58, 0.5)",
                                }}
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <stat.icon size={16} className="text-text-secondary" />
                                    <span
                                        className="text-xs text-text-secondary uppercase tracking-wider"
                                        style={{ fontFamily: "var(--font-inter)" }}
                                    >
                                        {stat.label}
                                    </span>
                                </div>
                                <div
                                    className="text-3xl font-bold text-gold"
                                    style={{ fontFamily: "var(--font-orbitron)" }}
                                >
                                    {stat.value}
                                </div>
                            </div>
                        ))}
                    </motion.div>

                    {/* Formation View */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mb-12"
                    >
                        <h2
                            className="text-2xl font-bold text-white mb-6"
                            style={{ fontFamily: "var(--font-teko)" }}
                        >
                            Formation (4-3-3)
                        </h2>
                        <FormationView players={team.players} teamColor={team.primaryColor} />
                    </motion.div>

                    {/* Full Squad */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <div className="flex items-center gap-4 mb-6">
                            <h2
                                className="text-2xl font-bold text-white"
                                style={{ fontFamily: "var(--font-teko)" }}
                            >
                                Full Squad
                            </h2>
                            <div className="flex-1 h-px bg-gold/30" />
                        </div>

                        {team.players.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {team.players.map((player, i) => (
                                    <motion.div
                                        key={player.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="flex items-center gap-4 p-4 rounded-xl"
                                        style={{
                                            background: "rgba(26, 31, 58, 0.5)",
                                            border: "1px solid rgba(212, 175, 55, 0.1)",
                                        }}
                                    >
                                        {/* Mini card */}
                                        <div
                                            className="w-[60px] h-[86px] rounded-md flex-shrink-0 overflow-hidden"
                                            style={{
                                                background: "linear-gradient(135deg, #0a1628, #162447)",
                                                border: "1px solid rgba(212, 175, 55, 0.2)",
                                            }}
                                        >
                                            {player.cardImageUrl ? (
                                                <img
                                                    src={player.cardImageUrl}
                                                    alt={player.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex flex-col items-center justify-center">
                                                    <span
                                                        className="text-gold text-xl font-bold"
                                                        style={{ fontFamily: "var(--font-orbitron)" }}
                                                    >
                                                        {player.overallRating}
                                                    </span>
                                                    <span className="text-[10px] text-text-secondary">
                                                        {player.position}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Player info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="text-white font-medium truncate">
                                                {player.name}
                                            </div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span
                                                    className="text-xs px-2 py-0.5 rounded"
                                                    style={{
                                                        background: "rgba(212, 175, 55, 0.2)",
                                                        color: "#d4af37",
                                                    }}
                                                >
                                                    {player.position}
                                                </span>
                                                <span className="text-sm text-text-secondary">
                                                    {player.overallRating} OVR
                                                </span>
                                            </div>
                                            {player.soldPrice && (
                                                <div className="text-sm text-green-400 mt-1">
                                                    ₹{player.soldPrice.toLocaleString()}
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 text-text-secondary">
                                No players in this team yet
                            </div>
                        )}
                    </motion.div>
                </div>
            </main>
        </PageTransition>
    );
}
