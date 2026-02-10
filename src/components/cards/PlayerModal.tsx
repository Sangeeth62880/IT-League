"use client";

import React, { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { FifaCard } from "@/components/cards/FifaCard";
import type { Player, Team } from "@/types";

interface PlayerModalProps {
    player: Player | null;
    onClose: () => void;
}

// Position colors
const positionColors: Record<string, string> = {
    GK: "#facc15", // Yellow
    DEF: "#22c55e", // Green
    MID: "#3b82f6", // Blue
    FWD: "#ef4444", // Red
};

// Card type colors
const cardTypeColors: Record<string, string> = {
    GOLD: "#d4af37",
    SILVER: "#c0c0c0",
    BRONZE: "#cd7f32",
    ICONIC: "#00e5ff",
};

export function PlayerModal({ player, onClose }: PlayerModalProps) {
    // Handle escape key
    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            }
        },
        [onClose]
    );

    // Add/remove event listeners and body scroll lock
    useEffect(() => {
        if (player) {
            document.addEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [player, handleKeyDown]);

    return (
        <AnimatePresence>
            {player && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-md"
                        onClick={onClose}
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none"
                    >
                        <div className="relative pointer-events-auto max-w-[500px] w-full">
                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="absolute -top-12 right-0 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"
                                aria-label="Close modal"
                            >
                                <X size={20} className="text-white" />
                            </button>

                            {/* Card */}
                            <div className="flex justify-center">
                                <FifaCard player={player} size="lg" />
                            </div>

                            {/* Info Panel */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="mt-4 p-6 rounded-xl"
                                style={{ background: "rgba(26, 31, 58, 0.9)" }}
                            >
                                {/* Name and Position */}
                                <div className="flex items-center justify-between mb-4">
                                    <h2
                                        className="text-3xl font-bold text-white"
                                        style={{ fontFamily: "var(--font-teko)" }}
                                    >
                                        {player.name}
                                    </h2>

                                    <span
                                        className="px-3 py-1 rounded-full text-xs font-bold uppercase"
                                        style={{
                                            backgroundColor: positionColors[player.position] || "#666",
                                            color: player.position === "GK" ? "#000" : "#fff",
                                        }}
                                    >
                                        {player.position}
                                    </span>
                                </div>

                                {/* Rating and Card Type */}
                                <div className="flex items-center gap-6 mb-4">
                                    <div>
                                        <span className="text-xs text-text-secondary uppercase">Rating</span>
                                        <div
                                            className="text-2xl font-bold"
                                            style={{
                                                fontFamily: "var(--font-orbitron)",
                                                color: "#d4af37",
                                            }}
                                        >
                                            {player.overallRating}
                                        </div>
                                    </div>

                                    <div>
                                        <span className="text-xs text-text-secondary uppercase">Type</span>
                                        <div
                                            className="text-lg font-semibold"
                                            style={{ color: cardTypeColors[player.cardType] || "#fff" }}
                                        >
                                            {player.cardType}
                                        </div>
                                    </div>

                                    <div>
                                        <span className="text-xs text-text-secondary uppercase">Base Price</span>
                                        <div className="text-lg font-semibold text-white">
                                            ₹{player.basePrice.toLocaleString()}
                                        </div>
                                    </div>
                                </div>

                                {/* Status */}
                                {player.status === "SOLD" && player.team && (
                                    <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/30">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: (player.team as Team).primaryColor }}
                                        />
                                        <span className="text-green-400 text-sm">
                                            Sold to <span className="font-semibold">{(player.team as Team).name}</span> for{" "}
                                            <span className="font-bold">₹{player.soldPrice?.toLocaleString()}</span>
                                        </span>
                                    </div>
                                )}

                                {player.status === "UNSOLD" && (
                                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                                        <span className="text-red-400 text-sm font-semibold">Unsold</span>
                                    </div>
                                )}

                                {/* Optional Stats Grid */}
                                {(player.pace || player.shooting || player.passing || player.dribbling || player.defending || player.physical) && (
                                    <div className="mt-4 pt-4 border-t border-gray-700">
                                        <span className="text-xs text-text-secondary uppercase mb-2 block">Stats</span>
                                        <div className="grid grid-cols-3 gap-3">
                                            {[
                                                { label: "PAC", value: player.pace },
                                                { label: "SHO", value: player.shooting },
                                                { label: "PAS", value: player.passing },
                                                { label: "DRI", value: player.dribbling },
                                                { label: "DEF", value: player.defending },
                                                { label: "PHY", value: player.physical },
                                            ].map((stat) => (
                                                stat.value && (
                                                    <div key={stat.label} className="flex items-center gap-2">
                                                        <span className="text-xs text-text-secondary w-8">{stat.label}</span>
                                                        <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full rounded-full"
                                                                style={{
                                                                    width: `${stat.value}%`,
                                                                    backgroundColor:
                                                                        stat.value >= 80 ? "#22c55e" : stat.value >= 60 ? "#facc15" : "#ef4444",
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-xs text-white w-6 text-right">{stat.value}</span>
                                                    </div>
                                                )
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

export default PlayerModal;
