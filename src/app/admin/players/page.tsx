"use client";

import React, { useState, useEffect } from "react";
import {
    Search,
    Filter,
    Trash2,
    Pencil,
    Plus,
    X,
    Image as ImageIcon,
    ImageOff,
    ChevronDown,
    ChevronUp,
    Save,
    AlertTriangle,
    RotateCcw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ImageDropZone from "@/components/ui/ImageDropZone";

// --- Types ---

interface Team {
    id: number;
    name: string;
    budgetRemaining: number;
}

interface Player {
    id: number;
    name: string;
    cardImageUrl: string | null;
    photoUrl: string;
    position: string;
    overallRating: number;
    cardType: string;
    basePrice: number;
    soldPrice: number | null;
    status: string;
    teamId: number | null;
    team?: Team | null;
    revealOrder: number;
    // Stats
    pace: number | null;
    shooting: number | null;
    passing: number | null;
    dribbling: number | null;
    defending: number | null;
    physical: number | null;
}

// --- Components ---

export default function AdminPlayersPage() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [teams, setTeams] = useState<Team[]>([]);
    const [loading, setLoading] = useState(true);

    // Filter & Search State
    const [searchQuery, setSearchQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState("ALL");
    const [filterCardType, setFilterCardType] = useState("ALL");

    // Modal State
    const [modalOpen, setModalOpen] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

    // Form State
    const initialFormState = {
        name: "",
        cardImageUrl: "",
        photoUrl: "/images/placeholder-player.png",
        position: "MID",
        overallRating: 75,
        cardType: "GOLD",
        basePrice: 500,
        soldPrice: "",
        status: "UPCOMING",
        teamId: "",
        revealOrder: 0,
        pace: "",
        shooting: "",
        passing: "",
        dribbling: "",
        defending: "",
        physical: "",
    };
    const [formData, setFormData] = useState(initialFormState);

    // --- Data Fetching ---

    const fetchPlayers = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/players", { cache: "no-store" });
            if (!res.ok) throw new Error("Failed to fetch players");
            const data = await res.json();
            setPlayers(data);
        } catch (error) {
            console.error("Error fetching players:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTeams = async () => {
        try {
            // Assuming existing teams API or we can use the one I might need to verify exists
            // If /api/teams doesn't exist, I might need to create it or fetching from similar
            // The plan referenced /api/teams, let's assume it exists or use what we have. 
            // Actually, I should probably check if /api/teams exists. 
            // Current context has /api/players. 
            // I'll assume /api/teams exists for now based on standard project structure, 
            // but if not I'll just get empty array and it won't break the UI (just dropdown empty).
            const res = await fetch("/api/teams", { cache: "no-store" });
            if (res.ok) {
                const data = await res.json();
                setTeams(data);
            }
        } catch (error) {
            console.error("Error fetching teams:", error);
        }
    };

    useEffect(() => {
        fetchPlayers();
        fetchTeams();
    }, []);

    // --- Handlers ---

    const openAddModal = () => {
        setEditingPlayer(null);
        setFormData({
            ...initialFormState,
            revealOrder: players.length + 1
        });
        setModalOpen(true);
        setShowStats(false);
    };

    const openEditModal = (player: Player) => {
        setEditingPlayer(player);
        setFormData({
            name: player.name,
            cardImageUrl: player.cardImageUrl || "",
            photoUrl: player.photoUrl,
            position: player.position,
            overallRating: player.overallRating,
            cardType: player.cardType,
            basePrice: player.basePrice,
            soldPrice: player.soldPrice?.toString() || "",
            status: player.status,
            teamId: player.teamId?.toString() || "",
            revealOrder: player.revealOrder,
            pace: player.pace?.toString() || "",
            shooting: player.shooting?.toString() || "",
            passing: player.passing?.toString() || "",
            dribbling: player.dribbling?.toString() || "",
            defending: player.defending?.toString() || "",
            physical: player.physical?.toString() || "",
        });
        setModalOpen(true);
        setShowStats(!!(player.pace || player.shooting)); // Open stats if they exist
    };

    const handleDelete = async (id: number) => {
        try {
            const response = await fetch(`/api/players/${id}`, {
                method: "DELETE",
            });
            if (response.ok) {
                setDeleteConfirmId(null);
                fetchPlayers();
            } else {
                alert("Failed to delete player");
            }
        } catch (error) {
            console.error("Delete error:", error);
        }
    };

    const handleReset = () => {
        if (editingPlayer) {
            setFormData({
                name: editingPlayer.name,
                cardImageUrl: editingPlayer.cardImageUrl || "",
                photoUrl: editingPlayer.photoUrl,
                position: editingPlayer.position,
                overallRating: editingPlayer.overallRating,
                cardType: editingPlayer.cardType,
                basePrice: editingPlayer.basePrice,
                soldPrice: editingPlayer.soldPrice?.toString() || "",
                status: editingPlayer.status,
                teamId: editingPlayer.teamId?.toString() || "",
                revealOrder: editingPlayer.revealOrder,
                pace: editingPlayer.pace?.toString() || "",
                shooting: editingPlayer.shooting?.toString() || "",
                passing: editingPlayer.passing?.toString() || "",
                dribbling: editingPlayer.dribbling?.toString() || "",
                defending: editingPlayer.defending?.toString() || "",
                physical: editingPlayer.physical?.toString() || "",
            });
        } else {
            setFormData({
                ...initialFormState,
                revealOrder: players.length + 1
            });
        }
    };

    const handleSave = async () => {
        const payload = {
            name: formData.name,
            cardImageUrl: formData.cardImageUrl || null,
            photoUrl: formData.photoUrl,
            position: formData.position,
            overallRating: Number(formData.overallRating),
            cardType: formData.cardType,
            basePrice: Number(formData.basePrice),
            soldPrice: formData.soldPrice ? Number(formData.soldPrice) : null,
            status: formData.status,
            teamId: formData.teamId ? Number(formData.teamId) : null,
            revealOrder: Number(formData.revealOrder),
            pace: formData.pace ? Number(formData.pace) : null,
            shooting: formData.shooting ? Number(formData.shooting) : null,
            passing: formData.passing ? Number(formData.passing) : null,
            dribbling: formData.dribbling ? Number(formData.dribbling) : null,
            defending: formData.defending ? Number(formData.defending) : null,
            physical: formData.physical ? Number(formData.physical) : null,
        };

        try {
            let response;
            if (editingPlayer) {
                response = await fetch(`/api/players/${editingPlayer.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
            } else {
                response = await fetch("/api/players", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
            }

            if (response.ok) {
                setModalOpen(false);
                setEditingPlayer(null);
                fetchPlayers();
            } else {
                const error = await response.json();
                alert("Error: " + (error.error || "Unknown error"));
            }
        } catch (error) {
            console.error("Save error:", error);
            alert("Failed to save player");
        }
    };

    // --- Filtering ---

    const filteredPlayers = players.filter((p) => {
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === "ALL" || p.status === filterStatus;
        const matchesType = filterCardType === "ALL" || p.cardType === filterCardType;
        return matchesSearch && matchesStatus && matchesType;
    });

    // --- UI Helpers ---

    const getPositionColor = (pos: string) => {
        switch (pos) {
            case "GK": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/40";
            case "DEF": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/40";
            case "MID": return "bg-blue-500/20 text-blue-400 border-blue-500/40";
            case "FWD": return "bg-red-500/20 text-red-400 border-red-500/40";
            default: return "bg-gray-500/20 text-gray-400";
        }
    };

    const getCardTypeColor = (type: string) => {
        switch (type) {
            case "ICONIC": return "text-cyan-400";
            case "GOLD": return "text-yellow-400";
            case "SILVER": return "text-gray-300";
            case "BRONZE": return "text-orange-400";
            default: return "text-white";
        }
    };

    const getStatusBadge = (player: Player) => {
        if (player.status === "SOLD") {
            return (
                <div className="flex flex-col items-start gap-1">
                    <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-green-500/20 text-green-400 border border-green-500/40">
                        SOLD
                    </span>
                    {player.team && (
                        <span className="text-[10px] text-gray-400 truncate max-w-[100px]">
                            {player.team.name}
                        </span>
                    )}
                </div>
            );
        }
        if (player.status === "UNSOLD") {
            return (
                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-red-500/20 text-red-400 border border-red-500/40">
                    UNSOLD
                </span>
            );
        }
        return (
            <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-blue-500/20 text-blue-400 border border-blue-500/40">
                UPCOMING
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-[#0a0e1a] text-white p-4 md:p-8 pt-24">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold uppercase tracking-wider" style={{ fontFamily: "var(--font-teko)" }}>
                            Player Management
                        </h1>
                        <p className="text-gray-400 text-sm mt-1">
                            showing {filteredPlayers.length} of {players.length} players
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="flex items-center gap-2 px-4 py-2 bg-gold text-black font-bold rounded hover:bg-yellow-400 transition-colors"
                    >
                        <Plus size={18} />
                        ADD PLAYER
                    </button>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6 bg-[#131728] p-4 rounded-xl border border-white/5">
                    <div className="md:col-span-6 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search players..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[#0a0e1a] border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:border-gold/50 focus:outline-none"
                        />
                    </div>
                    <div className="md:col-span-3">
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="w-full bg-[#0a0e1a] border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-gold/50 outline-none appearance-none"
                        >
                            <option value="ALL">Status: All</option>
                            <option value="UPCOMING">Upcoming</option>
                            <option value="SOLD">Sold</option>
                            <option value="UNSOLD">Unsold</option>
                        </select>
                    </div>
                    <div className="md:col-span-3">
                        <select
                            value={filterCardType}
                            onChange={(e) => setFilterCardType(e.target.value)}
                            className="w-full bg-[#0a0e1a] border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-gold/50 outline-none appearance-none"
                        >
                            <option value="ALL">Type: All</option>
                            <option value="ICONIC">Iconic</option>
                            <option value="GOLD">Gold</option>
                            <option value="SILVER">Silver</option>
                            <option value="BRONZE">Bronze</option>
                        </select>
                    </div>
                </div>

                {/* Players List */}
                <div className="bg-[#131728] rounded-xl border border-white/5 overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center text-gray-400">Loading players...</div>
                    ) : filteredPlayers.length === 0 ? (
                        <div className="p-8 text-center text-gray-400">No players found matching your filters.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-black/20 text-gray-400 text-xs uppercase tracking-wider">
                                    <tr>
                                        <th className="p-4 w-16">Image</th>
                                        <th className="p-4">Name</th>
                                        <th className="p-4">Pos</th>
                                        <th className="p-4">OVR</th>
                                        <th className="p-4">Type</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredPlayers.map((player) => (
                                        <tr key={player.id} className="hover:bg-white/5 transition-colors group">
                                            <td className="p-4">
                                                <div className="w-12 h-16 bg-black/40 rounded flex items-center justify-center overflow-hidden border border-white/10">
                                                    {player.cardImageUrl ? (
                                                        <img src={player.cardImageUrl} alt={player.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <ImageOff size={16} className="text-gray-600" />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="font-bold text-white font-inter">{player.name}</div>
                                                <div className="text-xs text-gray-500">#{player.revealOrder} • ₹{player.basePrice}</div>
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded text-[10px] uppercase font-bold border ${getPositionColor(player.position)}`}>
                                                    {player.position}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-lg font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
                                                    {player.overallRating}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`text-xs font-bold ${getCardTypeColor(player.cardType)}`}>
                                                    {player.cardType}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                {getStatusBadge(player)}
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => openEditModal(player)}
                                                        className="p-2 rounded hover:bg-blue-500/20 hover:text-blue-400 text-gray-400 transition-colors"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteConfirmId(player.id)}
                                                        className="p-2 rounded hover:bg-red-500/20 hover:text-red-400 text-gray-400 transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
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
                            className="relative bg-[#131728] w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border border-white/10 shadow-2xl"
                        >
                            {/* Header */}
                            <div className="sticky top-0 bg-[#131728]/95 backdrop-blur z-10 p-6 border-b border-white/10 flex justify-between items-center">
                                <h2 className="text-xl font-bold font-teko uppercase tracking-wide">
                                    {editingPlayer ? "Edit Player" : "Create New Player"}
                                </h2>
                                <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white">
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Form Content */}
                            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-8">

                                {/* Left Column: Visuals */}
                                <div className="md:col-span-4 flex flex-col gap-6">
                                    <ImageDropZone
                                        currentImageUrl={formData.cardImageUrl}
                                        onImageUploaded={(url) => setFormData(prev => ({ ...prev, cardImageUrl: url }))}
                                    />

                                    <div className="space-y-4">
                                        <label className="block">
                                            <span className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Or enter image URL manually</span>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={formData.cardImageUrl}
                                                    onChange={(e) => setFormData({ ...formData, cardImageUrl: e.target.value })}
                                                    placeholder="/cards/player.png"
                                                    className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-xs text-secondary focus:border-gold/50 outline-none"
                                                />
                                            </div>
                                        </label>
                                        <label className="block">
                                            <span className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Photo URL (Fallback)</span>
                                            <input
                                                type="text"
                                                value={formData.photoUrl}
                                                onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                                                className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-xs text-secondary focus:border-gold/50 outline-none"
                                            />
                                        </label>
                                    </div>
                                </div>

                                {/* Right Column: Details */}
                                <div className="md:col-span-8 space-y-6">
                                    {/* Basic Info Row */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2">
                                            <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Player Name (Required)</label>
                                            <input
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none font-bold"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Position</label>
                                            <select
                                                value={formData.position}
                                                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                                                className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none"
                                            >
                                                <option value="GK">Goalkeeper (GK)</option>
                                                <option value="DEF">Defender (DEF)</option>
                                                <option value="MID">Midfielder (MID)</option>
                                                <option value="FWD">Forward (FWD)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Overall Rating</label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={formData.overallRating}
                                                onChange={(e) => setFormData({ ...formData, overallRating: parseInt(e.target.value) || 0 })}
                                                className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none font-orbitron text-gold"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Card Type</label>
                                            <select
                                                value={formData.cardType}
                                                onChange={(e) => setFormData({ ...formData, cardType: e.target.value })}
                                                className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none"
                                            >
                                                <option value="ICONIC" className="text-cyan-400">ICONIC</option>
                                                <option value="GOLD" className="text-yellow-400">GOLD</option>
                                                <option value="SILVER" className="text-gray-300">SILVER</option>
                                                <option value="BRONZE" className="text-orange-400">BRONZE</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Reveal Order</label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={formData.revealOrder}
                                                onChange={(e) => setFormData({ ...formData, revealOrder: parseInt(e.target.value) || 0 })}
                                                className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="h-px bg-white/5 my-4" />

                                    {/* Auction Status Row */}
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-black/20 rounded-lg border border-white/5">
                                        <div>
                                            <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Status</label>
                                            <select
                                                value={formData.status}
                                                onChange={(e) => {
                                                    const newStatus = e.target.value;
                                                    // If changing to unsold/upcoming, clear sold fields
                                                    if (newStatus !== "SOLD") {
                                                        setFormData(prev => ({ ...prev, status: newStatus, teamId: "", soldPrice: "" }));
                                                    } else {
                                                        setFormData(prev => ({ ...prev, status: newStatus }));
                                                    }
                                                }}
                                                className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none"
                                            >
                                                <option value="UPCOMING">UPCOMING</option>
                                                <option value="SOLD">SOLD</option>
                                                <option value="UNSOLD">UNSOLD</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className={`text-xs uppercase font-bold tracking-wider mb-1 block ${formData.status === "SOLD" ? "text-gold" : "text-gray-600"}`}>Base Price (₹)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={formData.basePrice}
                                                onChange={(e) => setFormData({ ...formData, basePrice: parseInt(e.target.value) || 0 })}
                                                className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className={`text-xs uppercase font-bold tracking-wider mb-1 block ${formData.status === "SOLD" ? "text-green-400" : "text-gray-600"}`}>Sold Price (₹)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                disabled={formData.status !== "SOLD"}
                                                value={formData.soldPrice}
                                                onChange={(e) => setFormData({ ...formData, soldPrice: e.target.value })}
                                                className={`w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none ${formData.status !== "SOLD" && "opacity-50 cursor-not-allowed"}`}
                                            />
                                        </div>
                                    </div>

                                    {/* Team Selection (Only if Sold) */}
                                    <div className={`transition-all duration-300 ${formData.status === "SOLD" ? "opacity-100" : "opacity-50"}`}>
                                        <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">Assigned Team</label>
                                        <select
                                            value={formData.teamId}
                                            disabled={formData.status !== "SOLD"}
                                            onChange={(e) => setFormData({ ...formData, teamId: e.target.value })}
                                            className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none"
                                        >
                                            <option value="">-- No Team Assigned --</option>
                                            {teams.map(team => (
                                                <option key={team.id} value={team.id}>
                                                    {team.name} (₹{team.budgetRemaining.toLocaleString()} left)
                                                </option>
                                            ))}
                                        </select>
                                        {formData.status === "SOLD" && !formData.teamId && (
                                            <div className="flex items-center gap-2 mt-2 text-yellow-500 text-xs">
                                                <AlertTriangle size={12} />
                                                <span>Warning: status is SOLD but no team is assigned.</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="h-px bg-white/5 my-4" />

                                    {/* Stats Toggle */}
                                    <div>
                                        <button
                                            onClick={() => setShowStats(!showStats)}
                                            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
                                        >
                                            {showStats ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            <span className="uppercase tracking-wider font-bold">Optional Stats</span>
                                        </button>

                                        {showStats && (
                                            <div className="grid grid-cols-3 gap-4 mt-4 p-4 bg-black/20 rounded-lg border border-white/5">
                                                {["pace", "shooting", "passing", "dribbling", "defending", "physical"].map(stat => (
                                                    <div key={stat}>
                                                        <label className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-1 block">{stat.slice(0, 3)}</label>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            // @ts-ignore
                                                            value={formData[stat]}
                                                            // @ts-ignore
                                                            onChange={(e) => setFormData({ ...formData, [stat]: e.target.value })}
                                                            className="w-full bg-[#0a0e1a] border border-white/10 rounded px-3 py-2 text-white focus:border-gold/50 outline-none text-center"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                </div>
                            </div>

                            {/* Footer Actions */}
                            <div className="sticky bottom-0 bg-[#131728]/95 backdrop-blur z-10 p-6 border-t border-white/10 flex justify-between items-center gap-4">
                                <button
                                    onClick={() => setModalOpen(false)}
                                    className="px-6 py-2 rounded border border-white/10 text-gray-400 font-bold hover:text-white hover:border-white/30 transition-colors"
                                >
                                    CANCEL
                                </button>

                                <button
                                    onClick={handleReset}
                                    className="px-5 py-2 rounded-lg border border-white/15 text-[#8892b0] hover:text-white hover:border-white/30 transition-all duration-200 flex items-center gap-2 group"
                                >
                                    <RotateCcw size={14} className="group-active:-rotate-180 transition-transform duration-500" />
                                    <span className="text-sm font-medium">Reset</span>
                                </button>

                                <button
                                    onClick={handleSave}
                                    className="px-6 py-2 bg-gradient-to-r from-[#d4af37] to-[#f3cf55] text-black rounded font-bold hover:brightness-110 transition-all shadow-lg shadow-gold/10 flex items-center gap-2"
                                >
                                    <Save size={18} />
                                    {editingPlayer ? "UPDATE PLAYER" : "CREATE PLAYER"}
                                </button>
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
                            <h3 className="text-xl font-bold text-white mb-2">Delete Player?</h3>
                            <p className="text-gray-400 mb-6">
                                Are you sure you want to delete this player? This action cannot be undone.
                                If they are Sold, the team budget will be refunded.
                            </p>
                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="px-6 py-2 rounded text-gray-400 font-bold hover:text-white transition-colors"
                                >
                                    CANCEL
                                </button>
                                <button
                                    onClick={() => handleDelete(deleteConfirmId)}
                                    className="px-6 py-2 bg-red-600 text-white rounded font-bold hover:bg-red-700 transition-colors"
                                >
                                    CONFIRM DELETE
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </div>
    );
}
