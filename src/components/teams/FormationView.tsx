"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import type { Player } from "@/types";

interface FormationViewProps {
    players: Player[];
    teamColor: string;
}

// 4-3-3 formation positions (percentages)
const FORMATION = {
    GK: [{ x: 50, y: 88 }],
    DEF: [
        { x: 15, y: 70 },
        { x: 38, y: 72 },
        { x: 62, y: 72 },
        { x: 85, y: 70 },
    ],
    MID: [
        { x: 25, y: 50 },
        { x: 50, y: 45 },
        { x: 75, y: 50 },
    ],
    FWD: [
        { x: 20, y: 22 },
        { x: 50, y: 18 },
        { x: 80, y: 22 },
    ],
};

export function FormationView({ players, teamColor }: FormationViewProps) {
    const [hoveredPlayer, setHoveredPlayer] = useState<Player | null>(null);

    // Group players by position
    const gk = players.filter((p) => p.position === "GK");
    const def = players.filter((p) => p.position === "DEF");
    const mid = players.filter((p) => p.position === "MID");
    const fwd = players.filter((p) => p.position === "FWD");

    // Assign players to formation slots
    const assignedPlayers = {
        GK: gk.slice(0, 1),
        DEF: def.slice(0, 4),
        MID: mid.slice(0, 3),
        FWD: fwd.slice(0, 3),
    };

    // Bench players (extras)
    const bench = [
        ...gk.slice(1),
        ...def.slice(4),
        ...mid.slice(3),
        ...fwd.slice(3),
    ];

    const renderPosition = (
        position: keyof typeof FORMATION,
        index: number,
        player?: Player
    ) => {
        const pos = FORMATION[position][index];
        if (!pos) return null;

        return (
            <motion.div
                key={`${position}-${index}`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.1 + (position === "GK" ? 0 : position === "DEF" ? 0.1 : position === "MID" ? 0.2 : 0.3) }}
                className="absolute flex flex-col items-center"
                style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: "translate(-50%, -50%)",
                }}
                onMouseEnter={() => player && setHoveredPlayer(player)}
                onMouseLeave={() => setHoveredPlayer(null)}
            >
                {player ? (
                    <>
                        {/* Player card mini */}
                        <div
                            className="w-[60px] h-[86px] rounded-md overflow-hidden relative cursor-pointer transition-transform hover:scale-110"
                            style={{
                                background: "linear-gradient(135deg, #0a1628, #162447)",
                                border: "1px solid rgba(212, 175, 55, 0.3)",
                                boxShadow: `0 0 15px ${teamColor}40`,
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
                                    <span className="text-[10px] text-text-secondary mt-1">
                                        {player.position}
                                    </span>
                                </div>
                            )}
                        </div>
                        {/* Player name */}
                        <span
                            className="text-[11px] text-white mt-1 text-center max-w-[70px] truncate"
                            style={{ textShadow: "0 2px 4px rgba(0,0,0,0.8)" }}
                        >
                            {player.name.split(" ").pop()}
                        </span>
                    </>
                ) : (
                    /* Empty slot */
                    <div
                        className="w-[50px] h-[50px] rounded-full flex items-center justify-center"
                        style={{
                            border: "2px dashed rgba(255, 255, 255, 0.2)",
                        }}
                    >
                        <Plus size={18} className="text-white/30" />
                    </div>
                )}
            </motion.div>
        );
    };

    return (
        <div className="relative">
            {/* Football Pitch */}
            <div
                className="relative w-full max-w-[700px] mx-auto"
                style={{ aspectRatio: "7/10" }}
            >
                {/* Pitch background */}
                <div
                    className="absolute inset-0 rounded-xl overflow-hidden"
                    style={{
                        background: `
              repeating-linear-gradient(
                to bottom,
                #1a5e1f 0%,
                #1a5e1f 10%,
                #237a28 10%,
                #237a28 20%
              )
            `,
                    }}
                >
                    {/* Pitch lines */}
                    <svg
                        className="absolute inset-0 w-full h-full"
                        viewBox="0 0 700 1000"
                        preserveAspectRatio="none"
                    >
                        {/* Outer boundary */}
                        <rect
                            x="20"
                            y="20"
                            width="660"
                            height="960"
                            fill="none"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth="2"
                        />

                        {/* Center line */}
                        <line
                            x1="20"
                            y1="500"
                            x2="680"
                            y2="500"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth="2"
                        />

                        {/* Center circle */}
                        <circle
                            cx="350"
                            cy="500"
                            r="100"
                            fill="none"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth="2"
                        />

                        {/* Center dot */}
                        <circle cx="350" cy="500" r="5" fill="rgba(255,255,255,0.25)" />

                        {/* Top penalty box */}
                        <rect
                            x="140"
                            y="20"
                            width="420"
                            height="180"
                            fill="none"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth="2"
                        />

                        {/* Top goal area */}
                        <rect
                            x="230"
                            y="20"
                            width="240"
                            height="70"
                            fill="none"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth="2"
                        />

                        {/* Top penalty arc */}
                        <path
                            d="M 260 200 Q 350 260 440 200"
                            fill="none"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth="2"
                        />

                        {/* Bottom penalty box */}
                        <rect
                            x="140"
                            y="800"
                            width="420"
                            height="180"
                            fill="none"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth="2"
                        />

                        {/* Bottom goal area */}
                        <rect
                            x="230"
                            y="910"
                            width="240"
                            height="70"
                            fill="none"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth="2"
                        />

                        {/* Bottom penalty arc */}
                        <path
                            d="M 260 800 Q 350 740 440 800"
                            fill="none"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth="2"
                        />
                    </svg>
                </div>

                {/* Players on pitch */}
                {FORMATION.GK.map((_, i) =>
                    renderPosition("GK", i, assignedPlayers.GK[i])
                )}
                {FORMATION.DEF.map((_, i) =>
                    renderPosition("DEF", i, assignedPlayers.DEF[i])
                )}
                {FORMATION.MID.map((_, i) =>
                    renderPosition("MID", i, assignedPlayers.MID[i])
                )}
                {FORMATION.FWD.map((_, i) =>
                    renderPosition("FWD", i, assignedPlayers.FWD[i])
                )}

                {/* Hover tooltip */}
                {hoveredPlayer && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute z-20 px-4 py-3 rounded-lg pointer-events-none"
                        style={{
                            left: "50%",
                            bottom: "10px",
                            transform: "translateX(-50%)",
                            background: "rgba(10, 14, 26, 0.95)",
                            border: "1px solid rgba(212, 175, 55, 0.3)",
                        }}
                    >
                        <div className="text-white font-bold">{hoveredPlayer.name}</div>
                        <div className="flex gap-3 text-sm text-text-secondary">
                            <span>Rating: {hoveredPlayer.overallRating}</span>
                            {hoveredPlayer.soldPrice && (
                                <span>Bought: ₹{hoveredPlayer.soldPrice.toLocaleString()}</span>
                            )}
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Bench */}
            {bench.length > 0 && (
                <div className="mt-6">
                    <h4 className="text-sm text-text-secondary uppercase tracking-wider mb-3 text-center">
                        Bench ({bench.length})
                    </h4>
                    <div className="flex gap-3 justify-center flex-wrap">
                        {bench.map((player, i) => (
                            <motion.div
                                key={player.id}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: i * 0.05 }}
                                className="w-[50px] h-[72px] rounded-md overflow-hidden"
                                style={{
                                    background: "linear-gradient(135deg, #0a1628, #162447)",
                                    border: "1px solid rgba(212, 175, 55, 0.2)",
                                }}
                            >
                                <div className="w-full h-full flex flex-col items-center justify-center">
                                    <span
                                        className="text-gold text-sm font-bold"
                                        style={{ fontFamily: "var(--font-orbitron)" }}
                                    >
                                        {player.overallRating}
                                    </span>
                                    <span className="text-[8px] text-text-secondary">
                                        {player.position}
                                    </span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default FormationView;
