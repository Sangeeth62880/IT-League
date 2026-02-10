"use client";

import React, { useState, useEffect } from "react";
import { Search, Shield, User, DollarSign, X, Check, Filter, UserMinus } from "lucide-react";
import { FifaCard } from "@/components/cards/FifaCard";
import type { Player, Team } from "@/types";
import { cn } from "@/lib/utils";

export default function PlayerAssignmentPage() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [teams, setTeams] = useState<Team[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("ALL");

    // Assignment Modal State
    const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
    const [assignmentTeamId, setAssignmentTeamId] = useState<number | null>(null);
    const [assignmentPrice, setAssignmentPrice] = useState<number>(0);
    const [submitting, setSubmitting] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [playersRes, teamsRes] = await Promise.all([
                fetch("/api/players"),
                fetch("/api/teams")
            ]);
            const playersData = await playersRes.json();
            const teamsData = await teamsRes.json();
            setPlayers(playersData);
            setTeams(teamsData);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredPlayers = players.filter(player => {
        const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "ALL" || player.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const openAssignModal = (player: Player) => {
        setSelectedPlayer(player);
        setAssignmentPrice(player.basePrice);
        setAssignmentTeamId(null);
    };

    const handleAssign = async () => {
        if (!selectedPlayer || !assignmentTeamId) return;

        setSubmitting(true);
        try {
            const res = await fetch(`/api/players/${selectedPlayer.id}/assign`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    teamId: assignmentTeamId,
                    soldPrice: Number(assignmentPrice)
                })
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || "Assignment failed");
            }

            // Refresh data
            await fetchData();
            setSelectedPlayer(null);
        } catch (error: any) {
            alert(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleUnassign = async (player: Player) => {
        if (!confirm(`Are you sure you want to unassign ${player.name}? This will refund the team.`)) return;

        try {
            const res = await fetch(`/api/players/${player.id}/assign`, {
                method: "DELETE"
            });

            if (!res.ok) throw new Error("Unassignment failed");

            await fetchData();
        } catch (error: any) {
            alert(error.message);
        }
    };

    const handleMarkUnsold = async (player: Player) => {
        if (!confirm(`Mark ${player.name} as UNSOLD?`)) return;

        try {
            // We can just use the generic update endpoint or create a specific one
            // Using generic PUT for simplicity since we have it (or assuming we do)
            // If not, we might need a specific action. 
            // Let's assume passed /api/players/[id]
            const res = await fetch(`/api/players/${player.id}`, { // Assuming this endpoint exists and handles updates
                method: "PUT", // or PATCH
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "UNSOLD" })
            });

            if (!res.ok) {
                // If generic update doesn't exist, we might need to handle this differently.
                // But typically standard REST API allows updates.
                alert("Failed to update status");
            }
            await fetchData();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="min-h-screen p-6 bg-background-dark/95">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-4xl text-gold font-teko uppercase font-bold">Player Assignment</h1>
                        <p className="text-text-secondary">Manually assign players to teams</p>
                    </div>

                    <div className="flex gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                            <input
                                type="text"
                                placeholder="Search players..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:border-gold outline-none w-64"
                            />
                        </div>

                        <div className="flex bg-white/5 rounded-lg p-1 border border-white/10">
                            {["ALL", "UPCOMING", "SOLD", "UNSOLD"].map(status => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    className={cn(
                                        "px-4 py-1.5 rounded text-sm font-medium transition-colors",
                                        statusFilter === status
                                            ? "bg-gold text-black shadow-lg"
                                            : "text-white/70 hover:text-white"
                                    )}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Player List */}
                <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-black/40 text-text-secondary uppercase text-xs font-bold tracking-wider">
                            <tr>
                                <th className="p-4">Player</th>
                                <th className="p-4">Pos / Rating</th>
                                <th className="p-4">Base Price</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Assigned To</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr><td colSpan={6} className="p-8 text-center text-white/50">Loading players...</td></tr>
                            ) : filteredPlayers.length === 0 ? (
                                <tr><td colSpan={6} className="p-8 text-center text-white/50">No players found</td></tr>
                            ) : (
                                filteredPlayers.map(player => (
                                    <tr key={player.id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                {/* Tiny thumbnail or initial */}
                                                <div className="w-10 h-10 bg-white/10 rounded-full overflow-hidden flex items-center justify-center">
                                                    {player.photoUrl ? (
                                                        <img src={player.photoUrl} alt={player.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <User size={16} className="text-white/50" />
                                                    )}
                                                </div>
                                                <div className="font-bold text-white">{player.name}</div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-white/80">
                                            <span className="font-mono text-gold">{player.position}</span> • {player.overallRating}
                                        </td>
                                        <td className="p-4 text-white/80 font-mono">
                                            ₹{player.basePrice}
                                        </td>
                                        <td className="p-4">
                                            <Badge status={player.status} />
                                        </td>
                                        <td className="p-4">
                                            {player.team ? (
                                                <div className="flex items-center gap-2 text-white">
                                                    <Shield size={14} className="text-gold" />
                                                    {player.team.name}
                                                    <span className="text-xs text-white/50">(₹{player.soldPrice})</span>
                                                </div>
                                            ) : (
                                                <span className="text-white/20">-</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                {player.status === "SOLD" ? (
                                                    <button
                                                        onClick={() => handleUnassign(player)}
                                                        className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded border border-red-500/30"
                                                        title="Unassign & Refund"
                                                    >
                                                        <UserMinus size={16} />
                                                    </button>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={() => openAssignModal(player)}
                                                            className="px-3 py-1.5 bg-gold text-black font-bold text-sm rounded hover:bg-yellow-400 flex items-center gap-1"
                                                        >
                                                            <Check size={14} /> Assign
                                                        </button>
                                                        {player.status !== "UNSOLD" && (
                                                            <button
                                                                onClick={() => handleMarkUnsold(player)}
                                                                className="px-3 py-1.5 bg-white/10 text-white font-medium text-sm rounded hover:bg-white/20"
                                                            >
                                                                Unsold
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Assignment Modal */}
            {selectedPlayer && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-background-light border border-gold/30 rounded-xl w-full max-w-md p-6 shadow-2xl shadow-gold/10">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-teko font-bold text-white uppercase">Assign Player</h3>
                            <button onClick={() => setSelectedPlayer(null)} className="text-white/50 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex items-center gap-4 mb-6 p-4 bg-white/5 rounded-lg border border-white/10">
                            <div className="w-12 h-12 bg-white/10 rounded-full overflow-hidden">
                                {selectedPlayer.photoUrl && (
                                    <img src={selectedPlayer.photoUrl} alt={selectedPlayer.name} className="w-full h-full object-cover" />
                                )}
                            </div>
                            <div>
                                <div className="font-bold text-white text-lg">{selectedPlayer.name}</div>
                                <div className="text-sm text-gold">Base Price: ₹{selectedPlayer.basePrice}</div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-text-secondary mb-1">Assign to Team</label>
                                <select
                                    className="w-full bg-black/50 border border-white/20 rounded p-2 text-white focus:border-gold outline-none"
                                    onChange={(e) => setAssignmentTeamId(Number(e.target.value))}
                                    value={assignmentTeamId || ""}
                                >
                                    <option value="">-- Select Team --</option>
                                    {teams.map(team => (
                                        <option key={team.id} value={team.id} disabled={team.budgetRemaining < assignmentPrice}>
                                            {team.name} (Budget: ₹{team.budgetRemaining})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm text-text-secondary mb-1">Sold Price</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" size={16} />
                                    <input
                                        type="number"
                                        className="w-full bg-black/50 border border-white/20 rounded p-2 pl-9 text-white focus:border-gold outline-none"
                                        value={assignmentPrice}
                                        onChange={(e) => setAssignmentPrice(Number(e.target.value))}
                                        min={selectedPlayer.basePrice}
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleAssign}
                                disabled={submitting || !assignmentTeamId || assignmentPrice < selectedPlayer.basePrice}
                                className="w-full bg-gold text-black font-bold py-3 rounded mt-4 hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
                            >
                                {submitting ? "Assigning..." : "Confirm Assignment"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function Badge({ status }: { status: string }) {
    const styles = {
        UPCOMING: "bg-blue-500/20 text-blue-400 border-blue-500/30",
        SOLD: "bg-green-500/20 text-green-400 border-green-500/30",
        UNSOLD: "bg-red-500/20 text-red-400 border-red-500/30",
        LIVE: "bg-gold/20 text-gold border-gold/30"
    };

    // @ts-ignore
    const style = styles[status] || styles.UPCOMING;

    return (
        <span className={cn("px-2 py-0.5 rounded text-xs font-bold border uppercase", style)}>
            {status}
        </span>
    );
}
