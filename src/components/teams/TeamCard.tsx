"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Users, Star, Wallet } from "lucide-react";
import { BudgetBar } from "./BudgetBar";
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

interface TeamCardProps {
    team: TeamWithStats;
    index: number;
}

export function TeamCard({ team, index }: TeamCardProps) {
    const formatCurrency = (amount: number) => {
        if (amount >= 100000) {
            return `₹${(amount / 1000).toFixed(0)}K`;
        }
        return `₹${amount.toLocaleString()}`;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
        >
            <Link href={`/teams/${team.id}`}>
                <div
                    className="p-7 rounded-2xl transition-all duration-300 cursor-pointer group"
                    style={{
                        background: "rgba(15, 19, 40, 0.6)",
                        border: `1px solid ${team.primaryColor}4d`,
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.border = `1px solid ${team.primaryColor}99`;
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = "0 8px 30px rgba(0,0,0,0.3)";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.border = `1px solid ${team.primaryColor}4d`;
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "none";
                    }}
                >
                    {/* Top Row: Logo + Name + Color Strip */}
                    <div className="flex items-center gap-4 mb-5">
                        {/* Logo or colored circle */}
                        {team.logoUrl ? (
                            <img
                                src={team.logoUrl}
                                alt={team.name}
                                className="w-16 h-16 rounded-full object-cover"
                            />
                        ) : (
                            <div
                                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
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
                        <div className="flex-1">
                            <h3
                                className="text-3xl font-bold text-white"
                                style={{ fontFamily: "var(--font-teko)" }}
                            >
                                {team.name}
                            </h3>
                        </div>

                        {/* Color strip */}
                        <div
                            className="w-10 h-1 rounded-full"
                            style={{ background: team.primaryColor }}
                        />
                    </div>

                    {/* Budget Bar */}
                    <div className="mb-5">
                        <BudgetBar
                            budgetRemaining={team.budgetRemaining}
                            budgetTotal={team.budgetTotal}
                        />
                    </div>

                    {/* Stats Row */}
                    <div className="flex gap-2 mb-5 flex-wrap">
                        <div
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs"
                            style={{ background: "rgba(255, 255, 255, 0.05)" }}
                        >
                            <Users size={12} className="text-text-secondary" />
                            <span className="text-text-secondary">Players:</span>
                            <span className="text-white">{team.playerCount}</span>
                        </div>

                        <div
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs"
                            style={{ background: "rgba(255, 255, 255, 0.05)" }}
                        >
                            <Star size={12} className="text-gold" />
                            <span className="text-text-secondary">Avg Rating:</span>
                            <span className="text-white">{team.averageRating || "—"}</span>
                        </div>

                        <div
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs"
                            style={{ background: "rgba(255, 255, 255, 0.05)" }}
                        >
                            <Wallet size={12} className="text-green-400" />
                            <span className="text-text-secondary">Spent:</span>
                            <span className="text-white">{formatCurrency(team.totalSpent)}</span>
                        </div>
                    </div>

                    {/* Player Roster Preview */}
                    <div>
                        <span className="text-xs text-text-secondary uppercase tracking-wider mb-2 block">
                            Squad Preview
                        </span>

                        {team.players.length > 0 ? (
                            <div className="flex items-center gap-2 overflow-x-auto pb-2">
                                {team.players.slice(0, 5).map((player) => (
                                    <div
                                        key={player.id}
                                        className="flex-shrink-0 w-[60px] h-[86px] rounded-md overflow-hidden relative"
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
                                                    className="text-gold text-lg font-bold"
                                                    style={{ fontFamily: "var(--font-orbitron)" }}
                                                >
                                                    {player.overallRating}
                                                </span>
                                                <span className="text-[8px] text-text-secondary truncate px-1 text-center">
                                                    {player.name.split(" ")[0]}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {team.players.length > 5 && (
                                    <div
                                        className="flex-shrink-0 w-[60px] h-[86px] rounded-md flex items-center justify-center"
                                        style={{
                                            background: "rgba(255, 255, 255, 0.05)",
                                            border: "1px dashed rgba(255, 255, 255, 0.2)",
                                        }}
                                    >
                                        <span className="text-sm text-text-secondary">
                                            +{team.players.length - 5}
                                        </span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-sm text-text-secondary/60 italic">
                                No players yet
                            </div>
                        )}
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}

export default TeamCard;
