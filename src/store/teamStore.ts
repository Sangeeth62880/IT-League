import { create } from "zustand";
import type { Team, Player } from "@/types";

interface TeamStore {
    teams: Team[];
    selectedTeam: Team | null;

    setTeams: (teams: Team[]) => void;
    setSelectedTeam: (team: Team | null) => void;
    updateTeam: (teamId: number, updates: Partial<Team>) => void;
    addPlayerToTeam: (teamId: number, player: Player) => void;
    removePlayerFromTeam: (teamId: number, playerId: number) => void;
}

export const useTeamStore = create<TeamStore>((set) => ({
    teams: [],
    selectedTeam: null,

    setTeams: (teams) => set({ teams }),
    setSelectedTeam: (team) => set({ selectedTeam: team }),

    updateTeam: (teamId, updates) => set((state) => ({
        teams: state.teams.map((t) =>
            t.id === teamId ? { ...t, ...updates } : t
        ),
        selectedTeam: state.selectedTeam?.id === teamId
            ? { ...state.selectedTeam, ...updates }
            : state.selectedTeam,
    })),

    addPlayerToTeam: (teamId, player) => set((state) => ({
        teams: state.teams.map((t) =>
            t.id === teamId
                ? { ...t, players: [...(t.players || []), player] }
                : t
        ),
    })),

    removePlayerFromTeam: (teamId, playerId) => set((state) => ({
        teams: state.teams.map((t) =>
            t.id === teamId
                ? { ...t, players: (t.players || []).filter((p) => p.id !== playerId) }
                : t
        ),
    })),
}));
