"use client";

import React, { useState, useEffect } from "react";
import {
    Pencil,
    Trash2,
    Users,
    Wallet,
    Star,
    Plus,
    X,
    UserMinus,
    ChevronDown,
    ChevronUp,
    Shield,
    AlertTriangle,
    RotateCcw,
    Save
} from "lucide-react";
import ImageDropZone from "@/components/ui/ImageDropZone";
import { motion, AnimatePresence } from "framer-motion";

// --- Types ---

interface Player {
    id: number;
    name: string;
    cardImageUrl: string | null;
    position: string;
    overallRating: number;
    basePrice: number;
    soldPrice: number | null;
    status: string;
    teamId: number | null;
}

interface Team {
    id: number;
    name: string;
    logoUrl: string | null;
    primaryColor: string;
    secondaryColor: string;
    budgetTotal: number;
    budgetRemaining: number;
    // Calculated fields from API
    playerCount: number;
    totalSpent: number;
    averageRating: number;
    players: Player[];
}

export default function AdminTeamsPage() {
    const [teams, setTeams] = useState<Team[]>([]);
    const [allPlayers, setAllPlayers] = useState<Player[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTeam, setEditingTeam] = useState<Team | null>(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

    // Form State
    const initialFormState = {
        name: "",
        logoUrl: "",
        primaryColor: "#d4af37",
        secondaryColor: "#ffd700",
        budgetTotal: 10000,
    };
    const [teamFormData, setTeamFormData] = useState(initialFormState);

    // Assignment State
    const [assigningTeamId, setAssigningTeamId] = useState<number | null>(null);
    const [assignPlayerId, setAssignPlayerId] = useState("");
    const [assignPrice, setAssignPrice] = useState("");

    // --- Data Fetching ---

    const fetchTeams = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/teams", { cache: "no-store" });
            if (!res.ok) throw new Error("Failed to fetch teams");
            const data = await res.json();
            setTeams(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchPlayers = async () => {
        try {
            const res = await fetch("/api/players", { cache: "no-store" });
            if (res.ok) {
                const data = await res.json();
                setAllPlayers(data);
            }
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchTeams();
        fetchPlayers();
    }, []);

    // --- Computed ---

    const unassignedPlayers = allPlayers.filter(
        (p) => !p.teamId && p.status !== "SOLD"
    );

    // --- Handlers ---

    const openAddModal = () => {
        setEditingTeam(null);
        setTeamFormData(initialFormState);
        setModalOpen(true);
    };

    const openEditModal = (team: Team) => {
        setEditingTeam(team);
        setTeamFormData({
            name: team.name,
            logoUrl: team.logoUrl || "",
            primaryColor: team.primaryColor,
            secondaryColor: team.secondaryColor,
            budgetTotal: team.budgetTotal,
        });
        setModalOpen(true);
    };

    const handleReset = () => {
        if (editingTeam) {
            setTeamFormData({
                name: editingTeam.name,
                logoUrl: editingTeam.logoUrl || "",
                primaryColor: editingTeam.primaryColor,
                secondaryColor: editingTeam.secondaryColor,
                budgetTotal: editingTeam.budgetTotal,
            });
        } else {
            setTeamFormData(initialFormState);
        }
    };

    const handleSaveTeam = async () => {
        const payload = {
            name: teamFormData.name,
            logoUrl: teamFormData.logoUrl,
            primaryColor: teamFormData.primaryColor,
            secondaryColor: teamFormData.secondaryColor,
            budgetTotal: Number(teamFormData.budgetTotal),
        };

        try {
            let response;
            if (editingTeam) {
                response = await fetch(`/api/teams/${editingTeam.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
            } else {
                response = await fetch("/api/teams", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
            }

            if (response.ok) {
                setModalOpen(false);
                setEditingTeam(null);
                fetchTeams();
            } else {
                const error = await response.json();
                alert("Error: " + (error.error || "Unknown error"));
            }
        } catch (error) {
            console.error("Save error:", error);
            alert("Failed to save team");
        }
    };

    const handleDeleteTeam = async (id: number) => {
        try {
            const res = await fetch(`/api/teams/${id}`, { method: "DELETE" });
            if (res.ok) {
                setDeleteConfirmId(null);
                await fetchTeams();
                await fetchPlayers();
            } else {
                alert("Failed to delete team");
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleRemovePlayer = async (teamId: number, playerId: number) => {
        try {
            const res = await fetch(`/api/teams/${teamId}/remove-player`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ playerId }),
            });
            if (res.ok) {
                await fetchTeams();
                await fetchPlayers();
            } else {
                alert("Failed to remove player");
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleAssignPlayer = async (teamId: number) => {
        if (!assignPlayerId || !assignPrice) return;
        try {
            const res = await fetch(`/api/teams/${teamId}/assign-player`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    playerId: Number(assignPlayerId),
                    soldPrice: Number(assignPrice),
                }),
            });
            if (res.ok) {
                setAssigningTeamId(null);
                setAssignPlayerId("");
                setAssignPrice("");
                await fetchTeams();
                await fetchPlayers();
            } else {
                const error = await res.json();
                alert("Assign error: " + error.error);
            }
        } catch (error) {
            console.error(error);
        }
    };

    // --- Helpers ---

    const getPositionColor = (pos: string) => {
        switch (pos) {
            case "GK": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/40";
            case "DEF": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/40";
            case "MID": return "bg-blue-500/20 text-blue-400 border-blue-500/40";
            case "FWD": return "bg-red-500/20 text-red-400 border-red-500/40";
            default: return "bg-gray-500/20 text-gray-400";
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0e1a] text-white p-4 md:p-8 pt-24">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold uppercase tracking-wider font-teko">
                            Team Management
                        </h1>
                        <p className="text-gray-400 text-sm mt-1">
                            {teams.length} teams registered
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="flex items-center gap-2 px-4 py-2 bg-gold text-black font-bold rounded hover:bg-yellow-400 transition-colors"
                    >
                        <Plus size={18} />
                        CREATE TEAM
                    </button>
                </div>

                {/* Team List */}
                <div className="space-y-6">
                    {loading ? (
                        <div className="p-8 text-center text-gray-400">Loading teams...</div>
                    ) : teams.length === 0 ? (
                        <div className="p-12 text-center border border-dashed border-white/10 rounded-xl">
                            <Shield className="mx-auto text-gray-600 mb-4" size={48} />
                            <p className="text-gray-400 mb-4">No teams created yet.</p>
                            <button onClick={openAddModal} className="text-gold hover:underline">Create your first team</button>
                        </div>
                    ) : (
                        teams.map((team) => {
                            const budgetPercent = (team.budgetRemaining / team.budgetTotal) * 100;
                            const budgetColor = budgetPercent > 50 ? "#00e676" : budgetPercent > 20 ? "#ffd700" : "#ff1744";

                            return (
                                <div
                                    key={team.id}
                                    className="relative bg-[#0f1328]/60 rounded-2xl border border-white/5 overflow-hidden transition-colors hover:border-white/10"
                                    style={{ borderLeft: `4px solid ${team.primaryColor}` }}
                                >
                                    <div className="p-6">
                                        {/* Team Header */}
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                                            <div className="flex items-center gap-4">
                                                <div
                                                    className="w-4 h-4 rounded-full shadow-lg shadow-black/50"
                                                    style={{ backgroundColor: team.primaryColor }}
                                                />
                                                <h2 className="text-2xl font-bold font-teko uppercase tracking-wide text-white">
                                                    {team.name}
                                                </h2>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => openEditModal(team)}
                                                    className="p-2 rounded-lg border border-gold/30 text-gold hover:bg-gold/10 transition-colors"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteConfirmId(team.id)}
                                                    className="p-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Budget Bar */}
                                        <div className="mb-6">
                                            <div className="flex justify-between text-xs text-secondary mb-2 uppercase tracking-wider font-bold">
                                                <span>Spent: ₹{team.totalSpent.toLocaleString()}</span>
                                                <span>₹{team.budgetRemaining.toLocaleString()} / ₹{team.budgetTotal.toLocaleString()}</span>
                                            </div>
                                            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full transition-all duration-500 ease-out"
                                                    style={{ width: `${budgetPercent}%`, backgroundColor: budgetColor }}
                                                />
                                            </div>
                                        </div>

                                        {/* Stats Row */}
                                        <div className="flex flex-wrap gap-3 mb-6">
                                            <div className="flex items-center gap-2 px-3 py-1 rounded bg-white/5 border border-white/5 text-xs text-gray-300">
                                                <Users size={12} />
                                                <span>Players: {team.playerCount}</span>
                                            </div>
                                            <div className="flex items-center gap-2 px-3 py-1 rounded bg-white/5 border border-white/5 text-xs text-gray-300">
                                                <Star size={12} className="text-gold" />
                                                <span>Avg Rating: {team.averageRating}</span>
                                            </div>
                                            <div className="flex items-center gap-2 px-3 py-1 rounded bg-white/5 border border-white/5 text-xs text-gray-300">
                                                <Wallet size={12} />
                                                <span>Remaining: ₹{team.budgetRemaining.toLocaleString()}</span>
                                            </div>
                                        </div>

                                        {/* Roster */}
                                        <div className="mb-6">
                                            <h3 className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-4 border-b border-white/5 pb-2">
                                                Roster ({team.playerCount})
                                            </h3>

                                            {team.players.length === 0 ? (
                                                <div className="text-gray-500 text-sm italic py-2">No players assigned yet.</div>
                                            ) : (
                                                <div className="space-y-2">
                                                    {team.players.map(player => (
                                                        <div key={player.id} className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-white/5 hover:bg-black/40 transition-colors group">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-10 h-10 rounded bg-gray-800 overflow-hidden flex-shrink-0">
                                                                    {player.cardImageUrl && (
                                                                        <img src={player.cardImageUrl} alt={player.name} className="w-full h-full object-cover" />
                                                                    )}
                                                                </div>
                                                                <div>
                                                                    <div className="text-sm font-bold text-white">{player.name}</div>
                                                                    <div className="flex items-center gap-2 mt-1">
                                                                        <span className={`px-1.5 py-0.5 rounded text-[10px] bg-black border ${getPositionColor(player.position)}`}>
                                                                            {player.position}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-6">
                                                                <span className="font-orbitron text-gold font-bold">{player.overallRating}</span>
                                                                <span className="text-sm text-gray-400">₹{player.soldPrice?.toLocaleString()}</span>
                                                                <button
                                                                    onClick={() => handleRemovePlayer(team.id, player.id)}
                                                                    className="p-1.5 text-red-400/50 hover:text-red-400 hover:bg-red-500/10 rounded transition-all opacity-0 group-hover:opacity-100"
                                                                    title="Remove from team"
                                                                >
                                                                    <UserMinus size={14} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {/* Assign Player Section */}
                                        <div className="border-t border-white/5 pt-4">
                                            {assigningTeamId === team.id ? (
                                                <div className="bg-black/20 p-4 rounded-lg border border-white/10 animate-in fade-in slide-in-from-top-2">
                                                    <div className="flex justify-between items-center mb-3">
                                                        <h4 className="text-xs font-bold uppercase text-gold">Assign Player</h4>
                                                        <button
                                                            onClick={() => setAssigningTeamId(null)}
                                                            className="text-gray-500 hover:text-white"
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                                                        <div className="md:col-span-6">
                                                            <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Select Player</label>
                                                            <select
                                                                value={assignPlayerId}
                                                                onChange={(e) => {
                                                                    const pid = e.target.value;
                                                                    setAssignPlayerId(pid);
                                                                    const p = unassignedPlayers.find(pl => pl.id === Number(pid));
                                                                    if (p) setAssignPrice(p.basePrice.toString());
                                                                }}
                                                                className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 outline-none"
                                                            >
                                                                <option value="">Select unassigned player...</option>
                                                                {unassignedPlayers.map(p => (
                                                                    <option key={p.id} value={p.id}>
                                                                        {p.name} ({p.position}, {p.overallRating}) - Base: ₹{p.basePrice}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                        <div className="md:col-span-3">
                                                            <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Sold Price (₹)</label>
                                                            <input
                                                                type="number"
                                                                value={assignPrice}
                                                                onChange={(e) => setAssignPrice(e.target.value)}
                                                                className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 outline-none"
                                                            />
                                                        </div>
                                                        <div className="md:col-span-3">
                                                            <button
                                                                onClick={() => handleAssignPlayer(team.id)}
                                                                disabled={!assignPlayerId || !assignPrice}
                                                                className="w-full h-[38px] bg-gradient-to-r from-gold to-yellow-500 text-black font-bold rounded text-sm hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                Assign
                                                            </button>
                                                        </div>
                                                    </div>
                                                    {assignPrice && (
                                                        <div className={`mt-2 text-xs text-right ${team.budgetRemaining - Number(assignPrice) < 0 ? "text-red-400" : "text-gray-400"}`}>
                                                            Budget after: ₹{(team.budgetRemaining - Number(assignPrice)).toLocaleString()}
                                                            {team.budgetRemaining - Number(assignPrice) < 0 && <span className="ml-1 font-bold">⚠ Exceeds budget!</span>}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => setAssigningTeamId(team.id)}
                                                    className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition-colors uppercase tracking-wider"
                                                >
                                                    <Plus size={14} />
                                                    Assign Player
                                                </button>
                                            )}
                                        </div>

                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* --- ADD/EDIT MODAL --- */}
            <AnimatePresence>
                {modalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setModalOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative bg-[#131728] w-full max-w-lg max-h-[90vh] rounded-xl border border-white/10 shadow-2xl overflow-hidden flex flex-col"
                        >
                            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0f1328]">
                                <h2 className="text-xl font-bold font-teko uppercase tracking-wide">
                                    {editingTeam ? "Edit Team" : "Create New Team"}
                                </h2>
                                <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-6 space-y-4 overflow-y-auto flex-1">
                                <div>
                                    <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Team Name</label>
                                    <input
                                        type="text"
                                        value={teamFormData.name}
                                        onChange={(e) => setTeamFormData({ ...teamFormData, name: e.target.value })}
                                        className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none font-bold"
                                        placeholder="e.g. Thunder FC"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Team Logo</label>
                                    <ImageDropZone
                                        currentImageUrl={teamFormData.logoUrl}
                                        onImageUploaded={(url) => setTeamFormData({ ...teamFormData, logoUrl: url })}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Primary Color</label>
                                        <div className="flex items-center gap-2 bg-[#0a0e1a] border border-white/10 rounded px-3 py-2">
                                            <input
                                                type="color"
                                                value={teamFormData.primaryColor}
                                                onChange={(e) => setTeamFormData({ ...teamFormData, primaryColor: e.target.value })}
                                                className="w-6 h-6 rounded cursor-pointer bg-transparent border-none p-0"
                                            />
                                            <span className="text-xs text-gray-400 font-mono">{teamFormData.primaryColor}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Secondary Color</label>
                                        <div className="flex items-center gap-2 bg-[#0a0e1a] border border-white/10 rounded px-3 py-2">
                                            <input
                                                type="color"
                                                value={teamFormData.secondaryColor}
                                                onChange={(e) => setTeamFormData({ ...teamFormData, secondaryColor: e.target.value })}
                                                className="w-6 h-6 rounded cursor-pointer bg-transparent border-none p-0"
                                            />
                                            <span className="text-xs text-gray-400 font-mono">{teamFormData.secondaryColor}</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Total Budget (₹)</label>
                                    <input
                                        type="number"
                                        value={teamFormData.budgetTotal}
                                        onChange={(e) => setTeamFormData({ ...teamFormData, budgetTotal: Number(e.target.value) })}
                                        className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none font-mono"
                                    />
                                </div>
                            </div>

                            <div className="p-6 border-t border-white/10 bg-[#0f1328] flex justify-between items-center">
                                <button
                                    onClick={() => setModalOpen(false)}
                                    className="px-4 py-2 text-gray-400 hover:text-white text-sm font-bold"
                                >
                                    CANCEL
                                </button>
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleReset}
                                        className="px-4 py-2 rounded border border-white/10 text-gray-400 hover:text-white hover:border-white/30 flex items-center gap-2 group"
                                    >
                                        <RotateCcw size={14} className="group-active:-rotate-180 transition-transform duration-500" />
                                        <span className="text-xs font-bold uppercase">Reset</span>
                                    </button>
                                    <button
                                        onClick={handleSaveTeam}
                                        className="px-6 py-2 bg-gold text-black rounded font-bold hover:bg-yellow-400 transition-colors flex items-center gap-2 text-sm"
                                    >
                                        <Save size={16} />
                                        {editingTeam ? "SAVE TEAM" : "CREATE TEAM"}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* --- DELETE CONFIRMATION --- */}
            <AnimatePresence>
                {deleteConfirmId && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-[#131728] p-8 rounded-xl border border-red-500/30 max-w-md w-full text-center"
                        >
                            <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-white mb-2">Delete Team?</h3>
                            <p className="text-gray-400 mb-6">
                                This will unassign all players from this team and reset their status to UPCOMING. This cannot be undone.
                            </p>
                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="px-6 py-2 rounded text-gray-400 font-bold hover:text-white transition-colors"
                                >
                                    CANCEL
                                </button>
                                <button
                                    onClick={() => deleteConfirmId && handleDeleteTeam(deleteConfirmId)}
                                    className="px-6 py-2 bg-red-600 text-white rounded font-bold hover:bg-red-700 transition-colors"
                                >
                                    DELETE TEAM
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </div>
    );
}
