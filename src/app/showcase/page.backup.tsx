"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, Unlock, Users, Play, RefreshCw, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Player } from "@/types";
import CardRevealAnimation from "@/components/showcase/CardRevealAnimation";
// We'll fetch players directly in the component, similar to other pages

export default function ShowcasePage() {
    const router = useRouter();
    const [isAdmin, setIsAdmin] = useState(false);
    const [password, setPassword] = useState("");
    const [players, setPlayers] = useState<Player[]>([]);
    const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
    const [selectedPlayerId, setSelectedPlayerId] = useState<string>("");
    const [isAnimating, setIsAnimating] = useState(false);
    const [loading, setLoading] = useState(true);

    // Fetch all players for admin dropdown
    useEffect(() => {
        fetch("/api/players")
            .then((res) => res.json())
            .then((data) => {
                setPlayers(data);
                const showcased = data.find((p: any) => p.isShowcased);
                if (showcased) {
                    setCurrentPlayer(showcased);
                }
                setLoading(false);
            })
            .catch((err) => {
                console.error("Failed to fetch players", err);
                setLoading(false);
            });
    }, []);

    // Polling for public view (simple way to keep in sync without websockets)
    useEffect(() => {
        if (isAdmin) return; // Admin controls local state mostly

        const interval = setInterval(() => {
            fetch("/api/players?showcased=true")
                .then((res) => res.json())
                .then((data) => {
                    // Start animation if a NEW player is showcased
                    // For simplicity in this version: if the fetched player is different from current, update it
                    // The API endpoint needs to support ?showcased=true filtering, or we filter locally
                    // Ideally we'd have a specific endpoint. Let's assume we filter the full list for now or add the filter.
                    // Or improved: fetch all players, find the showcased one.
                    // Doing a full fetch is okay for small player counts.

                    // Filter locally for now effectively
                    const showcased = Array.isArray(data) ? data.find((p: any) => p.isShowcased) : null;

                    if (showcased && showcased.id !== currentPlayer?.id) {
                        setCurrentPlayer(showcased);
                        setIsAnimating(true); // Trigger animation for new arrival
                    }
                });
        }, 3000); // 3 seconds poll

        return () => clearInterval(interval);
    }, [isAdmin, currentPlayer]);


    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === "admin123") {
            setIsAdmin(true);
            setPassword("");
        } else {
            alert("Invalid password");
        }
    };

    const handleReveal = async () => {
        if (!selectedPlayerId) return;

        const playerToReveal = players.find(p => p.id.toString() === selectedPlayerId.toString());
        if (!playerToReveal) return;

        // 1. Update DB to set isShowcased = true for this player (and false for others ideally? or just this one)
        // We'll create a quick server action or API call for this. 
        // For now, let's assume we use the generic update endpoint if available, but we need to clear others.
        // Actually, we'll just set it locally and maybe hit an endpoint to "set showcase".
        // Let's rely on a new endpoint: POST /api/players/[id]/showcase

        try {
            await fetch(`/api/players/${playerToReveal.id}/showcase`, { method: "POST" });

            // 2. Play Animation
            setCurrentPlayer(playerToReveal);
            setIsAnimating(true);
        } catch (error) {
            console.error("Failed to set showcase", error);
            alert("Failed to update showcase state");
        }
    };

    const handleReset = async () => {
        // Clear showcase
        try {
            await fetch(`/api/players/showcase/clear`, { method: "POST" }); // We need to implement this or similar
            setCurrentPlayer(null);
            setIsAnimating(false);
            setSelectedPlayerId("");
        } catch (error) {
            // console.error(error);
            setCurrentPlayer(null); // Force local clear at least
        }
    };

    return (
        <div className="relative min-h-[calc(100vh-70px)] bg-black overflow-hidden flex flex-col">

            {/* Admin Controls Overlay */}
            <div className={`absolute top-4 left-4 z-50 transition-all duration-300 ${isAdmin ? "opacity-100" : "opacity-50 hover:opacity-100"}`}>
                {!isAdmin ? (
                    <form onSubmit={handleLogin} className="flex gap-2">
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Admin Password"
                            className="bg-black/50 border border-white/20 rounded px-2 py-1 text-white text-sm w-32 focus:outline-none focus:border-gold"
                        />
                        <button type="submit" className="p-1 bg-white/10 rounded hover:bg-gold/20 text-white">
                            <Lock size={16} />
                        </button>
                    </form>
                ) : (
                    <div className="flex flex-col gap-4 bg-black/80 backdrop-blur-md p-4 rounded-lg border border-gold/30 w-80">
                        <div className="flex justify-between items-center border-b border-white/10 pb-2">
                            <h3 className="text-gold font-teko text-xl">Showcase Control</h3>
                            <button onClick={() => setIsAdmin(false)} className="text-white/50 hover:text-white">
                                <Unlock size={16} />
                            </button>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-xs text-text-secondary uppercase">Select Player</label>
                            <select
                                value={selectedPlayerId}
                                onChange={(e) => setSelectedPlayerId(e.target.value)}
                                className="bg-white/5 border border-white/20 rounded px-3 py-2 text-white text-sm focus:border-gold outline-none"
                            >
                                <option value="">-- Choose Player --</option>
                                <optgroup label="Upcoming">
                                    {players.filter(p => p.status === "UPCOMING").map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.position})</option>
                                    ))}
                                </optgroup>
                                <optgroup label="Sold">
                                    {players.filter(p => p.status === "SOLD").map(p => (
                                        <option key={p.id} value={p.id}>{p.name} - SOLD</option>
                                    ))}
                                </optgroup>
                                <optgroup label="Others">
                                    {players.filter(p => p.status !== "UPCOMING" && p.status !== "SOLD").map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </optgroup>
                            </select>
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button
                                onClick={handleReveal}
                                disabled={!selectedPlayerId}
                                className="flex-1 bg-gold text-black font-bold py-2 rounded flex items-center justify-center gap-2 hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Play size={16} /> REVEAL
                            </button>
                            <button
                                onClick={handleReset}
                                className="px-3 bg-white/10 text-white rounded hover:bg-red-500/20 hover:text-red-400"
                                title="Clear Stage"
                            >
                                <RefreshCw size={16} />
                            </button>
                        </div>

                        <div className="text-xs text-center text-white/30 pt-1">
                            {players.length} Players Loaded
                        </div>
                    </div>
                )}
            </div>

            {/* Main Stage */}
            <div className="flex-1 relative flex items-center justify-center">
                {/* Background Atmosphere */}
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gold/5 rounded-full blur-[100px] opacity-20 animate-pulse" />
                </div>

                {/* Content */}
                <div className="relative z-10 w-full h-full">
                    {currentPlayer ? (
                        <div key={currentPlayer.id} className="w-full h-full"> {/* Key forces remount on player change */}
                            <CardRevealAnimation
                                currentPlayer={currentPlayer}
                                onComplete={() => setIsAnimating(false)}
                            />
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center opacity-30">
                            <div className="text-6xl font-teko font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-white/10 tracking-widest">
                                IT SUPER LEAGUE
                            </div>
                            <div className="mt-4 text-gold/50 tracking-[0.5em] text-sm uppercase">
                                Waiting for Reveal
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Public Viewer indicator */}
            {!isAdmin && (
                <div className="absolute bottom-6 right-6 flex items-center gap-2 px-4 py-2 bg-black/50 backdrop-blur rounded-full border border-white/10 text-xs text-white/50">
                    <Eye size={12} /> SPECATOR VIEW
                </div>
            )}
        </div>
    );
}
