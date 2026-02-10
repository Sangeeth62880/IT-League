"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SearchX, ChevronDown } from "lucide-react";
import { FifaCard } from "@/components/cards/FifaCard";
import { PlayerModal } from "@/components/cards/PlayerModal";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageTransition } from "@/components/ui/PageTransition";
import type { Player } from "@/types";

// Filter options
const positions = ["All", "GK", "DEF", "MID", "FWD"];
const cardTypes = ["All", "GOLD", "SILVER", "BRONZE", "ICONIC"];
const statuses = ["All", "UPCOMING", "SOLD", "UNSOLD"];
const sortOptions = [
    { value: "rating-desc", label: "Rating: High → Low" },
    { value: "rating-asc", label: "Rating: Low → High" },
    { value: "price-desc", label: "Price: High → Low" },
    { value: "price-asc", label: "Price: Low → High" },
    { value: "name-asc", label: "Name: A → Z" },
];

// Pill button colors for card types
const cardTypePillColors: Record<string, { bg: string; text: string }> = {
    GOLD: { bg: "#d4af37", text: "#000" },
    SILVER: { bg: "#c0c0c0", text: "#000" },
    BRONZE: { bg: "#cd7f32", text: "#fff" },
    ICONIC: { bg: "#00e5ff", text: "#000" },
};

// Status pill colors
const statusPillColors: Record<string, { bg: string; text: string }> = {
    SOLD: { bg: "#22c55e", text: "#fff" },
    UNSOLD: { bg: "#ef4444", text: "#fff" },
};

export default function GalleryPage() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false); // Add error state
    const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

    // Filter states
    const [positionFilter, setPositionFilter] = useState("All");
    const [cardTypeFilter, setCardTypeFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("rating-desc");

    // Fetch players
    useEffect(() => {
        fetch("/api/players")
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch");
                return res.json();
            })
            .then((data) => {
                setPlayers(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Failed to fetch players:", err);
                setError(true);
                setLoading(false);
            });
    }, []);

    // Filtered and sorted players
    const filteredPlayers = useMemo(() => {
        let result = [...players];

        // Position filter
        if (positionFilter !== "All") {
            result = result.filter((p) => p.position === positionFilter);
        }

        // Card type filter
        if (cardTypeFilter !== "All") {
            result = result.filter((p) => p.cardType === cardTypeFilter);
        }

        // Status filter
        if (statusFilter !== "All") {
            result = result.filter((p) => p.status === statusFilter);
        }

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter((p) => p.name.toLowerCase().includes(query));
        }

        // Sort
        result.sort((a, b) => {
            switch (sortBy) {
                case "rating-desc":
                    return b.overallRating - a.overallRating;
                case "rating-asc":
                    return a.overallRating - b.overallRating;
                case "price-desc":
                    return b.basePrice - a.basePrice;
                case "price-asc":
                    return a.basePrice - b.basePrice;
                case "name-asc":
                    return a.name.localeCompare(b.name);
                default:
                    return 0;
            }
        });

        return result;
    }, [players, positionFilter, cardTypeFilter, statusFilter, searchQuery, sortBy]);

    // Clear all filters
    const clearFilters = () => {
        setPositionFilter("All");
        setCardTypeFilter("All");
        setStatusFilter("All");
        setSearchQuery("");
        setSortBy("rating-desc");
    };

    return (
        <PageTransition>
            <main className="min-h-screen pb-20" style={{ background: "linear-gradient(to bottom, #0a0e1a, #111833)" }}>
                {/* Header */}
                <div className="pt-12 pb-6 px-6 text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-5xl font-bold"
                        style={{
                            fontFamily: "var(--font-oswald)",
                            background: "linear-gradient(135deg, #ffd700 30%, #ffffff 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                        }}
                    >
                        Player Cards
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-text-secondary mt-2"
                        style={{ fontFamily: "var(--font-inter)" }}
                    >
                        {filteredPlayers.length} players in the auction pool
                    </motion.p>

                    {/* Divider */}
                    <div className="w-20 h-px bg-gold mx-auto mt-4" />
                </div>

                {/* Filter Bar */}
                <div
                    className="sticky top-[70px] z-40 py-4 px-6 mb-8"
                    style={{ background: "rgba(10, 14, 26, 0.9)", backdropFilter: "blur(8px)" }}
                >
                    <div className="max-w-7xl mx-auto space-y-4">
                        {/* Row 1: Position, Card Type, Status filters */}
                        <div className="flex flex-wrap items-center gap-4">
                            {/* Position Pills */}
                            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                                {positions.map((pos) => (
                                    <button
                                        key={pos}
                                        onClick={() => setPositionFilter(pos)}
                                        className="px-4 py-2 rounded-full text-xs uppercase font-medium transition-all whitespace-nowrap active:scale-95 focus-visible:outline-2 focus-visible:outline-gold"
                                        style={{
                                            fontFamily: "var(--font-inter)",
                                            background: positionFilter === pos ? "#d4af37" : "rgba(255,255,255,0.05)",
                                            color: positionFilter === pos ? "#000" : "#8892b0",
                                            border: `1px solid ${positionFilter === pos ? "#d4af37" : "rgba(255,255,255,0.1)"}`,
                                        }}
                                    >
                                        {pos}
                                    </button>
                                ))}
                            </div>

                            {/* Divider */}
                            <div className="hidden md:block w-px h-8 bg-gray-700" />

                            {/* Card Type Pills */}
                            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                                {cardTypes.map((type) => {
                                    const colors = cardTypePillColors[type];
                                    const isActive = cardTypeFilter === type;

                                    return (
                                        <button
                                            key={type}
                                            onClick={() => setCardTypeFilter(type)}
                                            className="px-4 py-2 rounded-full text-xs uppercase font-medium transition-all whitespace-nowrap active:scale-95 focus-visible:outline-2 focus-visible:outline-gold"
                                            style={{
                                                fontFamily: "var(--font-inter)",
                                                background: isActive ? (colors?.bg || "#d4af37") : "rgba(255,255,255,0.05)",
                                                color: isActive ? (colors?.text || "#000") : "#8892b0",
                                                border: `1px solid ${isActive ? (colors?.bg || "#d4af37") : "rgba(255,255,255,0.1)"}`,
                                            }}
                                        >
                                            {type}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Divider */}
                            <div className="hidden md:block w-px h-8 bg-gray-700" />

                            {/* Status Pills */}
                            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                                {statuses.map((status) => {
                                    const colors = statusPillColors[status];
                                    const isActive = statusFilter === status;

                                    return (
                                        <button
                                            key={status}
                                            onClick={() => setStatusFilter(status)}
                                            className="px-4 py-2 rounded-full text-xs uppercase font-medium transition-all whitespace-nowrap active:scale-95 focus-visible:outline-2 focus-visible:outline-gold"
                                            style={{
                                                fontFamily: "var(--font-inter)",
                                                background: isActive ? (colors?.bg || "#d4af37") : "rgba(255,255,255,0.05)",
                                                color: isActive ? (colors?.text || "#000") : "#8892b0",
                                                border: `1px solid ${isActive ? (colors?.bg || "#d4af37") : "rgba(255,255,255,0.1)"}`,
                                            }}
                                        >
                                            {status === "UPCOMING" ? "Available" : status}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Row 2: Search + Sort */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-between">
                            {/* Search */}
                            <div className="relative flex-1">
                                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search players..."
                                    className="w-full pl-11 pr-4 py-2.5 rounded-lg text-white placeholder:text-text-secondary transition-all"
                                    style={{
                                        background: "rgba(26, 31, 58, 0.8)",
                                        border: "1px solid rgba(255,255,255,0.1)",
                                        fontFamily: "var(--font-inter)",
                                        fontSize: "14px",
                                    }}
                                />
                            </div>

                            {/* Sort Dropdown */}
                            <div className="relative w-full sm:w-auto">
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="w-full sm:w-auto appearance-none pl-4 pr-10 py-2.5 rounded-lg text-white transition-all cursor-pointer"
                                    style={{
                                        background: "rgba(26, 31, 58, 0.8)",
                                        border: "1px solid rgba(255,255,255,0.1)",
                                        fontFamily: "var(--font-inter)",
                                        fontSize: "14px",
                                    }}
                                >
                                    {sortOptions.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown
                                    size={16}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="px-6 sm:px-8">
                    <div className="max-w-7xl mx-auto min-h-[50vh]">
                        {/* Loading State */}
                        {loading && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                                {Array.from({ length: 10 }).map((_, i) => (
                                    <SkeletonCard key={i} size="sm" className="w-full mx-auto" />
                                ))}
                            </div>
                        )}

                        {/* Error State */}
                        {error && !loading && (
                            <ErrorState onRetry={() => window.location.reload()} />
                        )}

                        {/* Empty State */}
                        {!loading && !error && filteredPlayers.length === 0 && (
                            <EmptyState
                                icon={SearchX}
                                title="No players found"
                                description="Try adjusting your filters or search query"
                                actionLabel="Clear Filters"
                                onAction={clearFilters}
                            />
                        )}

                        {/* Player Grid */}
                        {!loading && !error && filteredPlayers.length > 0 && (
                            <motion.div
                                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6"
                                layout
                            >
                                <AnimatePresence mode="popLayout">
                                    {filteredPlayers.map((player, index) => (
                                        <motion.div
                                            key={player.id}
                                            initial={{ opacity: 0, y: 30 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            transition={{ delay: index * 0.04, duration: 0.3 }}
                                            layout
                                            className="flex justify-center"
                                        >
                                            <FifaCard
                                                player={player}
                                                size="sm"
                                                statusOverlay={
                                                    player.status === "SOLD"
                                                        ? "sold"
                                                        : player.status === "UNSOLD"
                                                            ? "unsold"
                                                            : "available"
                                                }
                                                teamInfo={player.team as Player["team"]}
                                                onClick={() => setSelectedPlayer(player)}
                                            />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </motion.div>
                        )}
                    </div>
                </div>

                {/* Player Modal */}
                <PlayerModal player={selectedPlayer} onClose={() => setSelectedPlayer(null)} />
            </main>
        </PageTransition>
    );
}
